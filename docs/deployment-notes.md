
# **Snap Synapse – AI Readiness Audit v1**

**Deployment & Troubleshooting Notes**
_Last updated: 2025-09-29_

---

## **What this thing is**

- A React app (built with Vite) that runs client-side only.

- It lives at https://SnapSynapse.com/ai-audit/ inside your Hugo/cPanel hosting.

- It shows 10 questions, generates a radar chart, and blurs out recommendations until an email is entered.

- submit.php in the same folder catches submissions and forwards them to your inbox.

- Optional: submissions.csv logs everything as a backup.

---

## **Directory structure (after deploy)**

```
public_html/
├── ai-audit/
│   ├── index.html          (entry point for the React app)
│   ├── assets/...          (JS + CSS bundles created by Vite build)
│   ├── submit.php          (PHP endpoint for email capture)
│   ├── submissions.csv     (log file, grows with each submission)
│   └── .rate/              (temporary files for crude rate limiting)
```

---

## **How the pieces work**

1. **Frontend (React build)**

    - Local project: snap-audit/

    - Run npm run build → outputs dist/ folder.

    - Upload contents of dist/ → public_html/audit/.

    - Vite config sets base: "/audit/" so assets resolve correctly.

2. **Backend (submit.php)**

    - Accepts POST JSON { email, answers }.

    - Validates email.

    - Calls mail() or PHPMailer to send results to snapsynapse@gmail.com.

    - Also appends a CSV line for backup.

    - Simple IP rate-limit: 1 submission per 10 seconds.

3. **Email deliverability**

    - From: address = snapsynapse@gmail.com.

    - SPF/DKIM must be enabled in cPanel DNS for snapsynapse.com.

    - Optional DMARC for reporting.

---

## **Deployment checklist**

- Build locally with npm run build.

- Zip contents of dist/.

- Upload & extract into public_html/audit/.

- Upload submit.php into same folder.

- Test at https://SnapSynapse.com/audit/.

- Verify email arrives at snapsynapse@gmail.com.

- Check spam folder. Confirm SPF/DKIM pass.

- Confirm submissions.csv updates.

---

## **Common failure points**

### **1. White screen / nothing loads**

- Forgot to add vite.config.ts with base: "/audit/".

- Fix: add config, rebuild, re-upload.

### **2. App loads, but email blur never unlocks**

- Button only enables if:

    - All 10 questions are answered, **and**

    - Email contains an “@”.

- If still stuck, check browser console for JS errors.

### **3. Submit works, but no email arrives**

- Check submissions.csv: if it logs, PHP ran. Problem is mail delivery.

- Check SPF/DKIM/DMARC in cPanel → **Email Deliverability**.

- Ensure $to and $from in submit.php are set to valid addresses you control.

- If needed, switch to SMTP via PHPMailer.

### **4. Emails arrive in spam**

- SPF or DKIM not configured, or From: mismatch.

- Fix in DNS:

    - SPF: v=spf1 a mx include:yourhost ~all

    - DKIM: enable in cPanel, copy TXT record.

    - DMARC: _dmarc.snapsynapse.com TXT "v=DMARC1; p=none; rua=mailto:snapsynapse@gmail.com"

### **5. “429 Too many requests”**

- Rate limiter blocks >1 submission / 10 seconds from same IP.

- Wait 10s, try again.

- To disable: remove .rate/ code in submit.php.

### **6.** 

### **submissions.csv**

###  **not created**

- PHP may lack write perms.

- Fix: set /audit/ folder to allow PHP to write files.

- Or comment out the CSV block in submit.php.

---

## **Maintenance**

- **Update content/questions**: edit src/App.jsx, rebuild, re-upload.

- **Change email destination**: edit $to in submit.php.

- **Change From:**: edit $from and update SPF/DKIM records if needed.

- **Clean logs**: delete or rotate submissions.csv and .rate/ occasionally.

---

## **Test routine (every quarter)**

1. Answer all 10 questions, submit a test email you control.

2. Verify:

    - Results unblur in browser.

    - Email lands in inbox.

    - SPF/DKIM = pass in headers.

    - CSV logs the submission.

3. If anything fails → rebuild, redeploy, recheck DNS.

---

## **Optional upgrade path**

- Swap mail() for PHPMailer + SMTP for bulletproof delivery.

- Add Google reCAPTCHA or hCaptcha to reduce spam submissions.

- Store submissions in a database instead of CSV if growth warrants it.

