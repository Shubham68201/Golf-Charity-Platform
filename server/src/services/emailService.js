import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const send = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Golf Charity Platform" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`Email sent to ${to}: ${subject}`);
  } catch (err) {
    console.error(`Email send error: ${err.message}`);
    // Non-blocking — don't throw
  }
};

export const sendSubscriptionEmail = async (user) => {
  await send(
    user.email,
    "Welcome — You're In! 🎉",
    `<h2>Hi ${user.name},</h2>
    <p>Your <strong>${user.subscription.plan}</strong> subscription is now active!</p>
    <p>You can now enter your golf scores and participate in monthly draws.</p>
    <p>Your subscription is valid until <strong>${new Date(user.subscription.endDate).toLocaleDateString()}</strong>.</p>
    <br/>
    <p>Good luck! — The Golf Charity Team</p>`
  );
};

export const sendDrawPublishedEmail = async (user, draw) => {
  await send(
    user.email,
    `This Month's Draw Results — ${draw.month}/${draw.year}`,
    `<h2>Hi ${user.name},</h2>
    <p>The draw results for <strong>${draw.month}/${draw.year}</strong> are now live!</p>
    <p>Winning numbers: <strong>${draw.numbers.join(', ')}</strong></p>
    <p><a href="${process.env.FRONTEND_URL}/draws">View full results</a></p>
    <br/>
    <p>— The Golf Charity Team</p>`
  );
};

export const sendWinnerEmail = async (user, winner, draw) => {
  await send(
    user.email,
    'You Won! 🎉 Upload Your Proof',
    `<h2>Congratulations ${user.name}! 🏆</h2>
    <p>You matched <strong>${winner.matchCount} numbers</strong> in the ${draw.month}/${draw.year} draw!</p>
    <p>Your prize: <strong>₹${winner.prizeAmount.toFixed(2)}</strong></p>
    <p>Please upload your proof image to claim your prize:</p>
    <p><a href="${process.env.FRONTEND_URL}/dashboard">Go to Dashboard</a></p>
    <br/>
    <p>— The Golf Charity Team</p>`
  );
};

export const sendProofApprovedEmail = async (user, winner) => {
  await send(
    user.email,
    'Payment Incoming 💸',
    `<h2>Hi ${user.name},</h2>
    <p>Your proof has been verified! Payment of <strong>₹${winner.prizeAmount.toFixed(2)}</strong> is being processed.</p>
    <br/>
    <p>— The Golf Charity Team</p>`
  );
};

export const sendProofRejectedEmail = async (user) => {
  await send(
    user.email,
    'Verification Failed',
    `<h2>Hi ${user.name},</h2>
    <p>Unfortunately, your proof image could not be verified. Please contact support if you believe this is an error.</p>
    <br/>
    <p>— The Golf Charity Team</p>`
  );
};
