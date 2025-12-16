
const nodemailer = require('nodemailer');

let transporter;

// Only configure real transporter if credentials exist
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    // Verify connection configuration
    transporter.verify(function (error, success) {
        if (error) {
            console.warn('⚠️ Email Service Warning: Connection failed. Check SMTP settings in .env');
            console.warn(error.message);
        } else {
            console.log('✅ Email Server is ready');
        }
    });
} else {
    console.log('ℹ️ Email Service: No credentials found in .env. Email features disabled (Mock Mode).');
    // Mock transporter to prevent crashes
    transporter = {
        sendMail: async (mailOptions) => {
            console.log(`📧 [Mock Email] To: ${mailOptions.to} | Subject: ${mailOptions.subject}`);
            return { messageId: 'mock-id' };
        },
        verify: (cb) => cb(null, true)
    };
}

/**
 * Send Monthly Report
 */
const sendMonthlyReport = async (email, companyName, monthName, stats) => {
    if (!email) return;

    const html = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #0f172a; color: #fff; padding: 20px; text-align: center;">
            <h1 style="margin: 0; color: #D4AF37;">الخياط الذكي</h1>
            <p style="margin: 5px 0;">التقرير الشهري - ${companyName}</p>
        </div>
        <div style="padding: 20px;">
            <h2 style="color: #333;">ملخص أداء شهر ${monthName}</h2>
            <p>إليك ملخص العمليات المالية والتشغيلية للشهر الماضي:</p>
            
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <tr style="background-color: #f8fafc;">
                    <td style="padding: 15px; border-bottom: 1px solid #ddd;"><strong>إجمالي الإيرادات:</strong></td>
                    <td style="padding: 15px; border-bottom: 1px solid #ddd; color: #16a34a; font-weight: bold; font-size: 18px;">${stats.totalRevenue.toLocaleString()} SAR</td>
                </tr>
                <tr>
                    <td style="padding: 15px; border-bottom: 1px solid #ddd;"><strong>عدد الطلبات الجديدة:</strong></td>
                    <td style="padding: 15px; border-bottom: 1px solid #ddd;">${stats.totalOrders}</td>
                </tr>
                <tr style="background-color: #f8fafc;">
                    <td style="padding: 15px; border-bottom: 1px solid #ddd;"><strong>الطلبات المكتملة:</strong></td>
                    <td style="padding: 15px; border-bottom: 1px solid #ddd;">${stats.completedOrders}</td>
                </tr>
                <tr>
                    <td style="padding: 15px; border-bottom: 1px solid #ddd;"><strong>القماش الأكثر مبيعاً:</strong></td>
                    <td style="padding: 15px; border-bottom: 1px solid #ddd;">${stats.topFabric || '---'}</td>
                </tr>
            </table>
            
            <p style="margin-top: 30px; font-size: 12px; color: #777; text-align: center;">تم إصدار هذا التقرير تلقائياً من نظام الخياط الذكي.</p>
        </div>
    </div>
    `;

    try {
        const info = await transporter.sendMail({
            from: `"Smart Tailor System" <${process.env.SMTP_USER || 'no-reply@smarttailor.com'}>`,
            to: email,
            subject: `التقرير الشهري: ${monthName} - ${companyName}`,
            html: html
        });
        console.log(`Monthly report sent to ${email}. MessageId: ${info.messageId}`);
    } catch (err) {
        console.error('Email Error (Monthly Report):', err.message);
    }
};

/**
 * Send Delayed Orders Alert
 */
const sendDelayedOrdersAlert = async (email, companyName, delayedOrders) => {
    if (!email || delayedOrders.length === 0) return;

    let rows = '';
    delayedOrders.forEach(order => {
        rows += `
        <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">#${order.ID}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${order.CustomerName}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${order.Phone}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${new Date(order.DeliveryDate).toLocaleDateString()}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee; color: red;">${order.DaysLate} يوم</td>
        </tr>`;
    });

    const html = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #ef4444; color: #fff; padding: 20px; text-align: center;">
            <h1 style="margin: 0;">تنبيه: طلبات متأخرة</h1>
            <p style="margin: 5px 0;">${companyName}</p>
        </div>
        <div style="padding: 20px;">
            <p>يوجد <strong>${delayedOrders.length}</strong> طلبات متأخرة عن موعد التسليم بأكثر من 8 أيام.</p>
            
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <thead style="background-color: #f1f5f9;">
                    <tr>
                        <th style="padding: 8px; text-align: right;">الطلب</th>
                        <th style="padding: 8px; text-align: right;">العميل</th>
                        <th style="padding: 8px; text-align: right;">الجوال</th>
                        <th style="padding: 8px; text-align: right;">الموعد</th>
                        <th style="padding: 8px; text-align: right;">التأخير</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
            
            <p style="margin-top: 20px;">يرجى متابعة هذه الطلبات مع المصنع أو المعرض فوراً.</p>
        </div>
    </div>
    `;

    try {
        const info = await transporter.sendMail({
            from: `"Smart Tailor System" <${process.env.SMTP_USER || 'no-reply@smarttailor.com'}>`,
            to: email,
            subject: `🔴 تنبيه: ${delayedOrders.length} طلبات متأخرة جداً`,
            html: html
        });
        console.log(`Delay alert sent to ${email}. MessageId: ${info.messageId}`);
    } catch (err) {
        console.error('Email Error (Delay Alert):', err.message);
    }
};

module.exports = {
    sendMonthlyReport,
    sendDelayedOrdersAlert
};
