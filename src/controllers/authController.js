const axios = require('axios');
const { auth } = require('../config/firebase');
// const admin = require("firebase-admin");
const admin = require('../config/firebase');

const { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  updatePassword
} = require('firebase/auth');
const { UserModel } = require('../models/userModel');
const jwt = require('jsonwebtoken');
const { generateOtp, getExpiryTime } = require('../utils/otp');
const { sendEmail } = require('../config/mailer');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        { id: user.id,
          email: user.email},
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES }
    );
};



const sendMsg91Otp = async (phone, otp) => {
  const payload = {
    template_id: process.env.MSG91_FLOW_TEMPLATE_ID,
    short_url: "0",
    recipients: [
      {
        mobiles: phone.replace("+", ""),
        var1: otp   // 🔴 MUST MATCH ##var1## IN TEMPLATE
      }
    ]
  };

  await axios.post(
    "https://control.msg91.com/api/v5/flow/",
    payload,
    {
      headers: {
        authkey: process.env.MSG91_AUTH_KEY,
        "Content-Type": "application/json"
      }
    }
  );
};



const authController = {

    // ==================== REGISTER WITH EMAIL ====================
    // POST /api/auth/register/email
    async registerWithEmail(req, res) {
        try {
            // 👇 DEBUG LOGS
            console.log('=================================');
            console.log('📦 Full Request Body:', req.body);
            console.log('📦 Body Type:', typeof req.body);
            console.log('📦 Body Keys:', Object.keys(req.body));
            console.log('=================================');
            
            const { email, password, firstName, lastName, phone } = req.body;
            
            console.log('📧 Email:', email);
            console.log('🔐 Password:', password);
            console.log('👤 First Name:', firstName);
            console.log('👤 Last Name:', lastName);
            console.log('📱 Phone:', phone);

            // ✅ Validation FIRST
            if (!email || !password) {
                console.log('❌ Validation failed: Missing email or password');
                return res.status(400).json({
                    success: false,
                    message: 'Email and password are required'
                });
            }

            if (!firstName || !lastName) {
                console.log('❌ Validation failed: Missing name fields');
                return res.status(400).json({
                    success: false,
                    message: 'First name and last name are required'
                });
            }

            console.log('✅ Validation passed');

            // Check if user already exists in YOUR database
            console.log('🔍 Checking if user exists in database...');
            const existingUser = await UserModel.findByEmail(email);
            if (existingUser) {
                console.log('❌ User already exists');
                return res.status(409).json({
                    success: false,
                    message: 'User with this email already exists'
                });
            }

            console.log('✅ User does not exist, proceeding...');

            // Create user in Firebase
            console.log('🔥 Creating user in Firebase...');
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;
            console.log('✅ Firebase user created:', firebaseUser.uid);

            // Send Firebase email verification
            console.log('📧 Sending Firebase verification email...');
            try {
                await sendEmailVerification(firebaseUser);
                console.log('✅ Firebase verification email sent');
            } catch (emailError) {
                console.log('⚠️ Firebase email failed:', emailError.message);
            }

            // Create user in YOUR database
            console.log('💾 Creating user in database...');
            const { uuid } = await UserModel.create({
                firebaseUid: firebaseUser.uid,
                email: email,
                phone: phone || null,
                firstName: firstName,
                lastName: lastName
            });
            console.log('✅ User created in database with UUID:', uuid);

            // Get user from database
            const user = await UserModel.findByUuid(uuid);

            // Generate OTP for email
            const emailOtp = generateOtp();
            const emailOtpExpiresAt = getExpiryTime();

            console.log('🔑 Generated OTP:', emailOtp);

            // Save email OTP in DB
            await UserModel.update(user.uuid, {
                email_otp: emailOtp,
                email_otp_expires_at: emailOtpExpiresAt
            });

            // Send email OTP via Nodemailer
            console.log('📧 Sending OTP email via Nodemailer...');
            try {
                await sendEmail({
                    to: user.email,
                    subject: 'Your registration OTP',
                    text: `Your email OTP code is ${emailOtp}. It will expire in 10 minutes.`
                });
                console.log('✅ OTP email sent successfully');
            } catch (emailError) {
                console.log('⚠️ OTP email failed:', emailError.message);
            }

            // Generate JWT
            const token = generateToken(user);

            console.log('✅ Registration complete!');

            res.status(201).json({
                success: true,
                message: 'OTP sent to your email. Please enter it to complete registration.',
                data: {
                    user: {
                        uuid: user.uuid,
                        email: user.email,
                        firstName: user.first_name,
                        lastName: user.last_name,
                        phone: user.phone,
                        isEmailVerified: false,
                        isPhoneVerified: user.is_phone_verified
                    },
                    token: token
                }
            });

        } catch (error) {
            console.log('❌ Registration Error:', error.message);
            console.log('❌ Error Code:', error.code);
            console.log('❌ Full Error:', error);
            
            let message = 'Registration failed';
            if (error.code === 'auth/email-already-in-use') {
                message = 'Email is already registered';
            } else if (error.code === 'auth/weak-password') {
                message = 'Password should be at least 6 characters';
            } else if (error.code === 'auth/invalid-email') {
                message = 'Invalid email address';
            }

            res.status(400).json({
                success: false,
                message: message,
                error: error.message
            });
        }
    },

    //====================Change password====================
    //POST/api/auth/change-password
    async changePassword(req, res) {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;
    const { email } = req.user; // from JWT

    // 🔎 Validation
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // 🔐 Re-authenticate with Firebase using the current password
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      currentPassword
    );

    const firebaseUser = userCredential.user;

    // 🔁 Update password
    await updatePassword(firebaseUser, newPassword);

    return res.json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error('CHANGE PASSWORD ERROR:', error.message);

    if (error.code === 'auth/wrong-password') {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    return res.status(500).json({ message: 'Unable to change password' });
  }
},

    // ==================== REGISTER WITH PHONE ====================
    // POST /api/auth/register/phone
    async registerWithPhone(req, res) {
        try {
            console.log('📱 Phone Registration:', req.body);
            
            const { fullName, phone, password } = req.body;
            


            if ( !fullName || !phone || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Full name,Phone and password are required'
                });
            }

            // Check if user already exists by phone
            const existingUser = await UserModel.findByPhone(phone);
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'User with this phone already exists'
                });
            }

            // Firebase needs an email, so create a fake one from phone
            const fakeEmail = `${phone.replace(/[^0-9]/g, '')}@phone.local`;

            const userCredential = await createUserWithEmailAndPassword(auth, fakeEmail, password);
            const firebaseUser = userCredential.user;

            // Create user in database
            const { uuid } = await UserModel.create({
                firebaseUid: firebaseUser.uid,
                email: fakeEmail,
                phone: phone
            });

            const user = await UserModel.findByUuid(uuid);

            // Generate phone OTP only
            const phoneOtp = generateOtp();
            const phoneOtpExpiresAt = getExpiryTime();

            await UserModel.update(user.uuid, {
                phone_otp: phoneOtp,
                phone_otp_expires_at: phoneOtpExpiresAt
            });

		await sendMsg91Otp(user.phone, phoneOtp);

            const token = generateToken(user);

            res.status(201).json({
                success: true,
                message: 'OTP sent to your phone. Please enter it to complete registration.',
                data: {
                    user: {
                        uuid: user.uuid,
                        phone: user.phone,
                        isPhoneVerified: user.is_phone_verified
                    },
                    token: token
                }
            });

        } catch (error) {
            console.log('❌ Register with phone error:', error.message);

            let message = 'Registration failed';
            if (error.code === 'auth/email-already-in-use') {
                message = 'Phone is already registered';
            } else if (error.code === 'auth/weak-password') {
                message = 'Password should be at least 6 characters';
            }

            res.status(400).json({
                success: false,
                message: message,
                error: error.message
            });
        }
    },

    // ==================== LOGIN WITH EMAIL ====================
    // POST /api/auth/login/email
    async loginWithEmail(req, res) {
        try {
            console.log('🔐 Login attempt:', req.body.email);
            
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email and password are required'
                });
            }

            console.log('🔥 Authenticating with Firebase...');
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;
            console.log('✅ Firebase auth successful');

            let user = await UserModel.findByFirebaseUid(firebaseUser.uid);

            if (!user) {
                console.log('⚠️ User not in database, creating...');
                const { uuid } = await UserModel.create({
                    firebaseUid: firebaseUser.uid,
                    email: firebaseUser.email
                });
                user = await UserModel.findByUuid(uuid);
            }

            await UserModel.updateLastLogin(user.uuid);

            if (firebaseUser.emailVerified && !user.is_email_verified) {
                await UserModel.update(user.uuid, { isEmailVerified: true });
            }

            const token = generateToken(user);

            console.log('✅ Login successful');

            res.json({
                success: true,
                message: 'Login successful',
                data: {
                    user: {
                        uuid: user.uuid,
                        email: user.email,
                        firstName: user.first_name,
                        lastName: user.last_name,
                        phone: user.phone,
                        profileImage: user.profile_image,
                        isEmailVerified: firebaseUser.emailVerified,
                        isPhoneVerified: user.is_phone_verified
                    },
                    token: token
                }
            });

        } catch (error) {
            console.log('❌ Login error:', error.message);

            let message = 'Login failed';
            if (error.code === 'auth/user-not-found') {
                message = 'User not found';
            } else if (error.code === 'auth/wrong-password') {
                message = 'Invalid password';
            } else if (error.code === 'auth/invalid-email') {
                message = 'Invalid email address';
            } else if (error.code === 'auth/too-many-requests') {
                message = 'Too many failed attempts. Please try again later.';
            }

            res.status(401).json({
                success: false,
                message: message,
                error: error.message
            });
        }
    },

// ==================== LOGIN WITH PHONE ====================
// POST /api/auth/login/phone
async loginWithPhone(req, res) {
  try {
    console.log('📱 Phone login attempt:', req.body.phone);

    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Phone and password are required'
      });
    }

    // 1️⃣ Find user in DB
    const user = await UserModel.findByPhone(phone);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // 2️⃣ Use SAME fake email stored in DB
    const fakeEmail = user.email;

    console.log('🔥 Firebase login using:', fakeEmail);

    // 3️⃣ Firebase authentication
    const userCredential = await signInWithEmailAndPassword(
      auth,
      fakeEmail,
      password
    );

    const firebaseUser = userCredential.user;
    console.log('✅ Firebase auth successful');

    // 4️⃣ Update last login
    await UserModel.updateLastLogin(user.uuid);

    // 5️⃣ Generate JWT
    const token = generateToken(user);

    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          uuid: user.uuid,
          phone: user.phone,
          email: user.email, // fake email
          firstName: user.first_name,
          lastName: user.last_name,
          profileImage: user.profile_image,
          isEmailVerified: user.is_email_verified,
          isPhoneVerified: user.is_phone_verified
        },
        token
      }
    });

  } catch (error) {
    console.log('❌ Phone login error:', error.code, error.message);

    let message = 'Login failed';

    if (error.code === 'auth/user-not-found') {
      message = 'User not found';
    } else if (error.code === 'auth/wrong-password') {
      message = 'Invalid password';
    } else if (error.code === 'auth/too-many-requests') {
      message = 'Too many failed attempts. Try again later';
    }

    return res.status(401).json({
      success: false,
      message,
      error: error.message
    });
  }
},






// ==================== SEND OTP TO PHONE ====================
async sendOtp(req, res) {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    const user = await UserModel.findByPhone(phone);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const otp = generateOtp();
    const expiresAt = getExpiryTime();

    await UserModel.update(user.uuid, {
      phone_otp: otp,
      phone_otp_expires_at: expiresAt
    });

    await sendMsg91Otp(phone, otp);

    res.json({
      success: true,
      message: 'OTP sent to phone successfully'
    });

  } catch (error) {
    console.log('❌ Send OTP error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP'
    });
  }
},







// ==================== VERIFY OTP ====================
async verifyOtp(req, res) {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone and OTP are required'
      });
    }

    const user = await UserModel.findByPhone(phone);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.phone_otp || !user.phone_otp_expires_at) {
      return res.status(400).json({
        success: false,
        message: 'No OTP requested or OTP expired'
      });
    }

    if (new Date() > new Date(user.phone_otp_expires_at)) {
      return res.status(400).json({
        success: false,
        message: 'OTP expired'
      });
    }

    if (user.phone_otp !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    await UserModel.update(user.uuid, {
      is_phone_verified: 1,
      phone_otp: null,
      phone_otp_expires_at: null
    });

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Phone verified successfully',
      data: { token }
    });

  } catch (error) {
    console.log('❌ Verify OTP error:', error.message);
    res.status(500).json({
      success: false,
      message: 'OTP verification failed'
    });
  }
},





    // ==================== FORGOT PASSWORD ====================
    // POST /api/auth/forgot-password
    async forgotPassword(req, res) {
        try {
            console.log('🔑 Forgot password request:', req.body.email);
            
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: 'Email is required'
                });
            }

            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'No user found with this email'
                });
            }

            const otp = generateOtp();
            const expiresAt = getExpiryTime();

            await UserModel.update(user.uuid, {
                password_reset_otp: otp,
                password_reset_otp_expires_at: expiresAt,
                can_reset_password: 0
            });

            await sendEmail({
                to: email,
                subject: 'Your password reset OTP',
                text: `Your OTP code is ${otp}. It will expire in 10 minutes.`
            });

            console.log('✅ Password reset OTP sent');

            res.json({
                success: true,
                message: 'Password reset OTP sent to your email.'
            });

        } catch (error) {
            console.log('❌ Forgot password error:', error.message);

            res.status(500).json({
                success: false,
                message: 'Failed to send password reset OTP',
                error: error.message
            });
        }
    },

    // ==================== VERIFY FORGOT PASSWORD OTP ====================
    // POST /api/auth/verify-forgot-otp
    async verifyForgotOtp(req, res) {
        try {
            const { email, otp } = req.body;

            if (!email || !otp) {
                return res.status(400).json({
                    success: false,
                    message: 'Email and OTP are required'
                });
            }

            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (!user.password_reset_otp || !user.password_reset_otp_expires_at) {
                return res.status(400).json({
                    success: false,
                    message: 'No OTP requested or OTP expired'
                });
            }

            const now = new Date();
            const expiresAt = new Date(user.password_reset_otp_expires_at);

            if (now > expiresAt) {
                return res.status(400).json({
                    success: false,
                    message: 'OTP expired'
                });
            }

            if (user.password_reset_otp !== otp) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid OTP'
                });
            }

            await UserModel.update(user.uuid, {
                password_reset_otp: null,
                password_reset_otp_expires_at: null,
                can_reset_password: 1
            });

            res.json({
                success: true,
                message: 'OTP verified. You can now set a new password.'
            });

        } catch (error) {
            console.log('❌ Verify forgot OTP error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to verify OTP',
                error: error.message
            });
        }
    },




// ==================== CREATE NEW PASSWORD ====================
async createNewPassword(req, res) {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email and new password are required"
      });
    }

    const user = await UserModel.findByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (!user.can_reset_password) {
      return res.status(400).json({
        success: false,
        message: "OTP not verified"
      });
    }

    let firebaseUid = user.firebase_uid;

    try {
      // 🔁 Try updating existing Firebase user
      await admin.auth().updateUser(firebaseUid, {
        password: newPassword
      });

    } catch (err) {
      // 🔥 HANDLE PROJECT / USER MISMATCH
      if (err.code === 'auth/user-not-found') {
        const fbUser = await admin.auth().createUser({
          email: email,
          password: newPassword
        });

        firebaseUid = fbUser.uid;

        await UserModel.update(user.uuid, {
          firebase_uid: firebaseUid
        });
      } else {
        throw err; // real error → bubble up
      }
    }

    // ✅ Clear reset flags
    await UserModel.update(user.uuid, {
      can_reset_password: 0,
      password_reset_otp: null,
      password_reset_otp_expires_at: null
    });

    return res.json({
      success: true,
      message: "Password reset successful. Please login."
    });

  } catch (error) {
    console.error("CREATE NEW PASSWORD ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reset password",
      error: error.message
    });
  }
},

    // ==================== SEND EMAIL OTP ====================
    // POST /api/auth/send-email-otp
    async sendEmailOtp(req, res) {
        try {
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: 'Email is required'
                });
            }

            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const otp = generateOtp();
            const expiresAt = getExpiryTime();

            await UserModel.update(user.uuid, {
                email_otp: otp,
                email_otp_expires_at: expiresAt
            });

            await sendEmail({
                to: email,
                subject: 'Your verification code',
                text: `Your OTP code is ${otp}. It will expire in 10 minutes.`
            });

            res.json({
                success: true,
                message: 'Email OTP sent successfully'
            });

        } catch (error) {
            console.log('❌ Send email OTP error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to send email OTP',
                error: error.message
            });
        }
    },

    // ==================== VERIFY EMAIL OTP ====================
    // POST /api/auth/verify-email-otp
    async verifyEmailOtp(req, res) {
        try {
            const { email, otp } = req.body;

            if (!email || !otp) {
                return res.status(400).json({
                    success: false,
                    message: 'Email and OTP are required'
                });
            }

            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (!user.email_otp || !user.email_otp_expires_at) {
                return res.status(400).json({
                    success: false,
                    message: 'No OTP requested or OTP expired'
                });
            }

            const now = new Date();
            const expiresAt = new Date(user.email_otp_expires_at);

            if (now > expiresAt) {
                return res.status(400).json({
                    success: false,
                    message: 'OTP expired'
                });
            }

            if (user.email_otp !== otp) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid OTP'
                });
            }

            await UserModel.update(user.uuid, {
                is_email_verified: 1,
                email_otp: null,
                email_otp_expires_at: null
            });

            res.json({
                success: true,
                message: 'Registration successful. Email verified.'
            });

        } catch (error) {
            console.log('❌ Verify email OTP error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to verify email OTP',
                error: error.message
            });
        }
    },

    // ==================== VERIFY PHONE OTP ====================
    // POST /api/auth/verify-phone-otp
    async verifyPhoneOtp(req, res) {
        try {
            const { phone, otp } = req.body;

            if (!phone || !otp) {
                return res.status(400).json({
                    success: false,
                    message: 'Phone and OTP are required'
                });
            }

            const user = await UserModel.findByPhone(phone);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (!user.phone_otp || !user.phone_otp_expires_at) {
                return res.status(400).json({
                    success: false,
                    message: 'No OTP requested or OTP expired'
                });
            }

            const now = new Date();
            const expiresAt = new Date(user.phone_otp_expires_at);

            if (now > expiresAt) {
                return res.status(400).json({
                    success: false,
                    message: 'OTP expired'
                });
            }

            if (user.phone_otp !== otp) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid OTP'
                });
            }

            await UserModel.update(user.uuid, {
                is_phone_verified: 1,
                phone_otp: null,
                phone_otp_expires_at: null
            });

            res.json({
                success: true,
                message: 'Phone OTP verified successfully'
            });

        } catch (error) {
            console.log('❌ Verify phone OTP error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to verify phone OTP',
                error: error.message
            });
        }
    },

    // ==================== RESEND VERIFICATION EMAIL ====================
    // POST /api/auth/resend-verification
    async resendVerification(req, res) {
        try {
            const currentUser = auth.currentUser;

            if (!currentUser) {
                return res.status(401).json({
                    success: false,
                    message: 'No user logged in'
                });
            }

            await sendEmailVerification(currentUser);

            res.json({
                success: true,
                message: 'Verification email sent'
            });

        } catch (error) {
            console.log('❌ Resend verification error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to send verification email',
                error: error.message
            });
        }
    },

    // ==================== LOGOUT ====================
    // POST /api/auth/logout
    async logout(req, res) {
        try {
            await signOut(auth);

            res.json({
                success: true,
                message: 'Logged out successfully'
            });

        } catch (error) {
            console.log('❌ Logout error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Logout failed',
                error: error.message
            });
        }
    },

    // ==================== GOOGLE SIGN-IN ====================
    // POST /api/auth/google-signin
    async googleSignIn(req, res) {
        try {
            console.log('🔐 Google sign-in:', req.body.email);
            
            const { email, fullname, photo, googleId, idToken } = req.body;

            if (!idToken) {
                return res.status(400).json({
                    success: false,
                    message: 'Google idToken is required'
                });
            }

            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: 'Email is required from Google profile'
                });
            }

            let user = await UserModel.findByEmail(email);

            if (!user) {
                const firstName = fullname ? fullname.split(' ')[0] : '';
                const lastName = fullname ? fullname.split(' ').slice(1).join(' ') : '';

                const { uuid } = await UserModel.create({
                    firebaseUid: googleId || idToken.substring(0, 128),
                    email,
                    firstName,
                    lastName,
                    phone: null,
                    profileImage: photo || null,
                    isEmailVerified: 1
                });

                user = await UserModel.findByUuid(uuid);
            } else {
                await UserModel.update(user.uuid, {
                    profileImage: photo || user.profile_image,
                    isEmailVerified: 1
                });

                user = await UserModel.findByUuid(user.uuid);
            }

            const token = generateToken(user);

            console.log('✅ Google sign-in successful');
            
            return res.json({
                success: true,
                message: 'Google sign-in successful',
                data: {
                    uuid: user.uuid,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    profileImage: user.profile_image,
                    isEmailVerified: true
                },
                token
            });

        } catch (error) {
            console.log('❌ Google sign-in error:', error.message);
            return res.status(500).json({
                success: false,
                message: 'Failed to sign in with Google',
                error: error.message
            });
        }
    },




    // ==================== GET CURRENT USER ====================
    // GET /api/auth/me
    async getCurrentUser(req, res) {
        try {
            const user = req.user;

            res.json({
                success: true,
                message: 'User retrieved',
                data: {
                    uuid: user.uuid,
                    email: user.email,
                    phone: user.phone,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    profileImage: user.profile_image,
                    dateOfBirth: user.date_of_birth,
                    gender: user.gender,
                    isEmailVerified: user.is_email_verified,
                    isPhoneVerified: user.is_phone_verified,
                    createdAt: user.created_at
                }
            });

        } catch (error) {
            console.log('❌ Get current user error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to get user',
                error: error.message
            });
        }
    }
};

module.exports = authController;
