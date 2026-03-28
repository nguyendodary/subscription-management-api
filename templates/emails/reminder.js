const reminderTemplate = ({ userName, planName, renewalDate, daysLeft, price }) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f4f6f9; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #667eea, #764ba2); padding: 32px; text-align: center; color: #fff; }
    .header h1 { margin: 0; font-size: 24px; }
    .body { padding: 32px; color: #333; line-height: 1.6; }
    .highlight { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px 16px; margin: 16px 0; border-radius: 4px; }
    .info-table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    .info-table td { padding: 8px 12px; border-bottom: 1px solid #eee; }
    .info-table td:first-child { font-weight: 600; color: #555; width: 40%; }
    .btn { display: inline-block; background: #667eea; color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: 600; margin-top: 16px; }
    .footer { background: #f8f9fa; padding: 20px 32px; text-align: center; font-size: 12px; color: #999; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Subscription Reminder</h1>
    </div>
    <div class="body">
      <p>Hi <strong>${userName}</strong>,</p>

      <div class="highlight">
        <strong>⏰ ${daysLeft === 0 ? 'Your subscription renews TODAY!' : `Your subscription renews in ${daysLeft} day${daysLeft > 1 ? 's' : ''}!`}</strong>
      </div>

      <p>Here are the details of your upcoming renewal:</p>

      <table class="info-table">
        <tr><td>Plan</td><td>${planName}</td></tr>
        <tr><td>Price</td><td>$${price.toFixed(2)}</td></tr>
        <tr><td>Renewal Date</td><td>${new Date(renewalDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td></tr>
      </table>

      <p>No action is needed if you want to continue. Your subscription will automatically renew.</p>
      <p>If you wish to cancel, please do so before the renewal date.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Subscription Manager. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

export default reminderTemplate;
