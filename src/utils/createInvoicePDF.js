//createInvoicePDF.js


const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const invoiceTemplate = require('./invoiceTemplate');

async function createInvoicePDF(invoiceData) {
  const invoicesDir = path.join(__dirname, '../../invoices');

  if (!fs.existsSync(invoicesDir)) {
    fs.mkdirSync(invoicesDir);
  }

  const fileName = `invoice_${Date.now()}.pdf`;
  const filePath = path.join(invoicesDir, fileName);

  const html = invoiceTemplate(invoiceData);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: filePath,
    format: 'A4',
    printBackground: true,
  });

  await browser.close();

  return `/invoices/${fileName}`;
}

module.exports = createInvoicePDF;