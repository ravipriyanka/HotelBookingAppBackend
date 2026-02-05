// pdf.service.js

import puppeteer from 'puppeteer';
import { generateInvoiceHTML } from '../utils/invoiceTemplate.js';

export const generateInvoicePDFBuffer = async (invoiceData) => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();

  const html = generateInvoiceHTML(invoiceData);
  await page.setContent(html, { waitUntil: 'networkidle0' });

  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
  });

  await browser.close();
  return pdfBuffer;
};