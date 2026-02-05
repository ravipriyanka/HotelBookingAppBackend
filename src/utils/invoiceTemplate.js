//invoiceTemplate.js

module.exports = function invoiceTemplate(data) {
  const {
    hotelName,
    hotelAddress,
    hotelPAN,
    hotelGST,
    guestName,
    guestEmail,
    guestPhone,
    orderNumber,
    invoiceNumber,
    orderDate,
    invoiceDate,
    checkIn,
    checkOut,
    roomName,
    unitPrice,
    qty,
    netAmount,
    taxRate,
    taxType,
    serviceFee,
  } = data;

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>Tax Invoice</title>

<style>
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial;
    margin: 0;
    padding: 24px;
    color: #111;
    background: #fff;
  }

  .header {
    text-align: center;
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 20px;
  }

  .brand {
    margin-bottom: 24px;
    
  }

  .brand h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
  }

  .brand p {
    margin: 4px 0;
    color: #777;
    font-size: 14px;
  }

  .row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .col {
    width: 48%;
    font-size: 14px;
    line-height: 1.6;
  }

  .label {
    font-weight: 600;
    margin-bottom: 6px;
  }

  .divider {
    border-top: 1px solid #e5e5e5;
    margin: 20px 0;
  }

  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    font-size: 14px;
  }

  .info-grid strong {
    display: block;
    font-weight: 600;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
    font-size: 14px;
  }

  th, td {
    border: 1px solid #ddd;
    padding: 10px;
    vertical-align: middle;
  }

  th {
    background: #f6f6f6;
    font-weight: 600;
    text-align: left;
  }

  td.center, th.center {
    text-align: center;
  }

  td.right, th.right {
    text-align: right;
  }
</style>
</head>

<body>

  <div class="header">Tax Invoice</div>

  <div class="brand">
    <h2>GoodweeksLuxury.com</h2>
    <p>Premium Hotel Booking Platform</p>
    <p><strong>Tax Invoice/Bill of Hotel</strong>
      <span style="float:right">(Original for Recipient)</span>
    </p>
  </div>

  <div class="row">
    <div class="col">
      <div class="label">Sold By:</div>
      ${hotelName}<br/>
      ${hotelAddress}<br/>
      IN<br/><br/>
      <strong>PAN No:</strong> ${hotelPAN}<br/>
      <strong>GST Registration No:</strong> ${hotelGST}
    </div>

    <div class="col">
      <div class="label">Billing Address:</div>
      ${guestName}<br/>
      ${guestEmail}<br/>
      ${guestPhone}<br/>
      IN
    </div>
  </div>

  <div class="divider"></div>

  <div class="info-grid">
    <div>
      <strong>Order Number:</strong>
      ${orderNumber}
    </div>
    <div>
      <strong>Invoice Number:</strong>
      ${invoiceNumber}
    </div>

    <div>
      <strong>Order Date:</strong>
      ${orderDate}
    </div>
    <div>
      <strong>Invoice Date:</strong>
      ${invoiceDate}
    </div>

    <div>
      <strong>Check-in:</strong>
      ${checkIn}
    </div>
    <div>
      <strong>Check-out:</strong>
      ${checkOut}
    </div>
  </div>

  <div class="divider"></div>

  <table>
    <thead>
      <tr>
        <th class="center">Sl. No</th>
        <th>Description</th>
        <th class="right">Unit Price</th>
        <th class="center">Qty</th>
        <th class="right">Net Amount</th>
        <th class="center">Tax Rate</th>
        <th class="center">Tax Type</th>
      </tr>
    </thead>

    <tbody>
      <tr>
        <td class="center">1</td>
        <td>${roomName} × ${qty} nights</td>
        <td class="right">₹${unitPrice}</td>
        <td class="center">${qty}</td>
        <td class="right">₹${netAmount}</td>
        <td class="center">${taxRate}%</td>
        <td class="center">${taxType}</td>
      </tr>

      ${
        serviceFee
          ? `
      <tr>
        <td class="center">2</td>
        <td>Service Fee</td>
        <td class="right">₹${serviceFee}</td>
        <td class="center">1</td>
        <td class="right">₹${serviceFee}</td>
        <td class="center">0%</td>
        <td class="center">-</td>
      </tr>`
          : ''
      }
    </tbody>
  </table>

</body>
</html>
`;
};