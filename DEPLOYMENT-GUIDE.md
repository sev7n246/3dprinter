# 🚀 Deployment Guide - 3D Printer SaaS

## Prerequisites

Before deploying, ensure you have:
- [ ] Firebase account (free tier works)
- [ ] Vercel account (free tier works)
- [ ] SePay merchant account (for payments)
- [ ] Custom domain (optional)
- [ ] Git repository on GitHub

---

## Step 1: Firebase Production Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `3d-printer-saas-prod`
4. Enable Google Analytics (optional)
5. Create project

### 1.2 Enable Firebase Services

**Authentication:**
```
1. Go to Authentication → Sign-in method
2. Enable "Email/Password"
3. Save
```

**Firestore Database:**
```
1. Go to Firestore Database
2. Click "Create database"
3. Start in "production mode"
4. Choose location (asia-southeast1 for Vietnam)
5. Create
```

**Storage:**
```
1. Go to Storage
2. Click "Get started"
3. Start in "production mode"
4. Choose location (same as Firestore)
5. Done
```

### 1.3 Get Firebase Configuration

1. Go to Project Settings → General
2. Scroll to "Your apps"
3. Click the Web icon (</>) to add web app
4. Register app name: `3d-printer-saas-web`
5. Copy the configuration values:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

### 1.4 Configure Firestore Security Rules

Go to Firestore → Rules and paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    // Orders collection
    match /orders/{orderId} {
      allow read: if request.auth != null &&
        (request.auth.uid == resource.data.userId ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      allow create: if request.auth != null;
      allow update: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Materials collection (read-only for customers)
    match /materials/{materialId} {
      allow read: if true;
      allow write: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Model files collection
    match /modelFiles/{fileId} {
      allow read: if request.auth != null &&
        (request.auth.uid == resource.data.userId ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      allow create: if request.auth != null;
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
```

### 1.5 Configure Storage Rules

Go to Storage → Rules and paste:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /models/{userId}/{allPaths=**} {
      allow read: if request.auth != null &&
        (request.auth.uid == userId ||
         firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == 'admin');
      allow write: if request.auth.uid == userId;
    }
  }
}
```

---

## Step 2: SePay Integration

### 2.1 Register Merchant Account

1. Go to [SePay Website](https://sepay.vn/)
2. Register merchant account
3. Complete KYC verification
4. Get credentials:
   - Merchant ID
   - Secret Key
   - API URL

### 2.2 Configure Webhook

1. In SePay dashboard, go to Settings → Webhooks
2. Add webhook URL: `https://yourdomain.com/api/webhook/sepay`
3. Save webhook secret
4. Test webhook endpoint

---

## Step 3: Vercel Deployment

### 3.1 Connect GitHub Repository

1. Push code to GitHub:
```bash
cd D:/claudekit-main/3d-printer-saas
git init
git add .
git commit -m "Initial commit - Production ready"
git branch -M main
git remote add origin https://github.com/yourusername/3d-printer-saas.git
git push -u origin main
```

2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "Import Project"
4. Connect GitHub account
5. Select `3d-printer-saas` repository
6. Configure project

### 3.2 Environment Variables

In Vercel Project Settings → Environment Variables, add:

**Firebase Configuration:**
```
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id (optional)
```

**SePay Configuration:**
```
SEPAY_MERCHANT_ID=your_merchant_id
SEPAY_SECRET_KEY=your_secret_key
SEPAY_API_URL=https://api.sepay.vn/v1
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

### 3.3 Deploy

1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)
3. Get deployment URL: `your-project.vercel.app`

---

## Step 4: Custom Domain (Optional)

### 4.1 Add Domain in Vercel

1. Go to Project Settings → Domains
2. Add custom domain: `yourdomain.com`
3. Follow DNS configuration instructions

### 4.2 Configure DNS

Add these records at your DNS provider:

```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### 4.3 SSL Certificate

Vercel automatically provisions SSL certificate.
Wait 5-10 minutes for certificate to be issued.

---

## Step 5: Post-Deployment

### 5.1 Create Admin User

1. Visit `https://yourdomain.com/register`
2. Register first user
3. Go to Firebase Console → Firestore
4. Find user document
5. Edit and set `role: "admin"`
6. Save

### 5.2 Add Materials

1. Login as admin
2. Go to Admin Panel
3. Add materials (PLA, ABS, PETG) manually in Firestore:

```javascript
// Collection: materials
{
  id: "pla-standard",
  name: "PLA Standard",
  description: "Vật liệu phổ biến, dễ in",
  pricePerGram: 200,
  density: 1.24,
  colors: ["Trắng", "Đen", "Đỏ", "Xanh", "Vàng"],
  inStock: true,
  properties: {
    strength: "medium",
    flexibility: "low",
    temperature: "190-220°C"
  }
}
```

### 5.3 Test Complete Flow

1. ✅ User registration
2. ✅ Login
3. ✅ Upload STL file
4. ✅ Customize settings
5. ✅ Add to cart
6. ✅ Checkout
7. ✅ Payment (test mode)
8. ✅ Order confirmation

---

## Step 6: Monitoring & Analytics

### 6.1 Vercel Analytics

Enable in Project Settings → Analytics (free tier available)

### 6.2 Google Analytics (Optional)

1. Create GA4 property
2. Get Measurement ID
3. Add to environment variables
4. Redeploy

### 6.3 Error Monitoring (Optional)

**Sentry:**
```bash
pnpm add @sentry/nextjs
npx @sentry/wizard -i nextjs
```

Follow wizard to configure.

---

## Step 7: Maintenance

### 7.1 Regular Updates

```bash
# Update dependencies
pnpm update

# Check for security issues
pnpm audit

# Deploy updates
git add .
git commit -m "Update dependencies"
git push
```

### 7.2 Backup Strategy

**Firestore:**
- Enable daily backups in Firebase Console
- Or use `firestore-backup-restore` npm package

**User Data:**
- Export users monthly
- Store backups securely

### 7.3 Monitoring Checklist

- [ ] Check error logs weekly
- [ ] Monitor Firebase usage (avoid quota limits)
- [ ] Review SePay transaction logs
- [ ] Check Vercel bandwidth usage
- [ ] Review user feedback
- [ ] Monitor site performance

---

## Troubleshooting

### Build Fails on Vercel

```bash
# Clear cache and rebuild
vercel --prod --force
```

### Firebase Connection Issues

- Verify environment variables are set
- Check Firebase project quotas
- Ensure security rules are correct

### Payment Webhook Not Working

- Verify webhook URL is correct
- Check SePay logs for errors
- Test webhook locally with ngrok first

### 404 Errors After Deployment

- Check Vercel deployment logs
- Verify all routes are correct
- Clear Vercel cache

---

## Success Checklist

- [x] Firebase project created
- [x] All services enabled
- [x] Security rules configured
- [x] SePay account setup
- [x] Vercel project deployed
- [x] Environment variables set
- [x] Custom domain configured (optional)
- [x] SSL certificate active
- [x] Admin user created
- [x] Materials added
- [x] Complete flow tested
- [x] Monitoring enabled
- [x] Backup strategy in place

---

**🎉 Congratulations! Your 3D Printer SaaS is now live!**

**Next Steps:**
1. Market your service
2. Gather user feedback
3. Iterate and improve
4. Scale as needed

For support or questions, create an issue in the GitHub repository.
