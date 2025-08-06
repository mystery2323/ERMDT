# ERMDT – Educational Remote Device Management Tool

**ERMDT** is a powerful, Firebase-powered Android client & web-based admin panel built for IT, security, and educational testing environments.

## 🚀 New Features

### Web Admin Panel v2.0
- ✅ **Modern Responsive UI** - Clean, professional interface using Tailwind CSS
- ✅ **Real-time Device Monitoring** - Live device status, battery levels, and connection status
- ✅ **Advanced Device Management** - View device details, send SMS, track activity
- ✅ **Comprehensive Logging** - Call logs, SMS history, app activity tracking
- ✅ **SMS Control Panel** - Send SMS to connected devices remotely
- ✅ **Database Viewer** - Real-time Firebase database browser
- ✅ **Enhanced Security** - Admin authentication with access control
- ✅ **Search & Filter** - Find devices by name, ID, model, or status
- ✅ **Professional Dashboard** - Statistics overview and activity monitoring

### Android Client v2.0
- ✅ **Auto Device Registration** - Automatic Firebase registration on install
- ✅ **Enhanced Device Tracking** - Battery, OS version, model, network info
- ✅ **Real-time Call Monitoring** - Incoming/outgoing calls with duration
- ✅ **SMS Monitoring** - Track sent/received messages
- ✅ **Remote SMS Control** - Receive and execute SMS commands from web panel
- ✅ **Background Service** - Persistent monitoring with foreground service
- ✅ **Firebase Command Listener** - Real-time command execution
- ✅ **Comprehensive Logging** - All activities logged to Firebase

## 📦 Project Structure

```bash
ERMDT/
├── android-client/             # Enhanced Android APK
│   ├── app/src/main/java/com/system/service/
│   │   ├── MainActivity.java          # Main activity with permissions
│   │   ├── DeviceMonitorService.java  # Background monitoring service
│   │   ├── DeviceUtils.java          # Device information utilities
│   │   ├── LogUtils.java             # Firebase logging utilities
│   │   ├── CallMonitor.java          # Call monitoring
│   │   ├── SMSMonitor.java           # SMS monitoring
│   │   ├── FirebaseCommandListener.java # Remote command execution
│   │   ├── SMSReceiver.java          # SMS broadcast receiver
│   │   ├── CallReceiver.java         # Call state receiver
│   │   └── BootReceiver.java         # Boot completed receiver
│   └── ...
├── web-admin/                  # Modern Web Admin Dashboard
│   ├── index.html             # Main interface
│   ├── components/
│   │   ├── auth.js           # Enhanced authentication
│   │   └── dashboard.js      # Feature-rich dashboard
│   ├── firebase/
│   │   └── firebase-config.js # Firebase configuration
│   └── .htaccess             # Apache configuration for hosting
├── firebase-database-structure.json # Expected DB structure
├── firebase-database-rules.json     # Security rules
└── README.md
```

## 🌟 Key Features

### Real-time Monitoring
- **Live Device Status** - Online/offline status with last seen timestamps
- **Battery Monitoring** - Real-time battery levels with visual indicators
- **Network Information** - Carrier, signal strength, connection type
- **Device Information** - Model, OS version, app version tracking

### Remote Control
- **SMS Commands** - Send SMS messages to connected devices
- **Device Information Requests** - Get updated device info on demand
- **Activity Monitoring** - Track calls, SMS, and app usage
- **Command History** - Track all remote commands sent

### Advanced Analytics
- **Call Logs** - Incoming, outgoing, missed calls with duration
- **SMS History** - Sent and received messages tracking
- **Device Activity** - App usage and system events
- **Performance Metrics** - Device performance and health monitoring

## 🚀 Quick Start

### 1. Development Environment (Replit)

The project is pre-configured for Replit development. Click the Run button to start the web admin on port 5000.

### 2. Firebase Setup

#### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing: `remoteadmin-a1089`
3. Enable **Realtime Database** and **Authentication**

#### Step 2: Configure Authentication
1. Go to Authentication > Sign-in method
2. Enable **Email/Password** provider
3. Add authorized admin emails in the Users tab

#### Step 3: Setup Realtime Database
1. Go to Realtime Database
2. Create database in test mode initially
3. Import the security rules from `firebase-database-rules.json`
4. Use the structure from `firebase-database-structure.json` as reference

#### Step 4: Update Configuration
1. Copy your Firebase config from Project Settings
2. Update `web-admin/firebase/firebase-config.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

3. Download `google-services.json` and place in `android-client/app/`

### 3. Android Development

#### Prerequisites
- Android Studio Arctic Fox or later
- Android SDK 21+ (Android 5.0+)
- Firebase project setup completed

#### Build Steps
1. Open `android-client/` in Android Studio
2. Sync project with Gradle files
3. Update Firebase configuration if needed
4. Build APK: `Build > Build Bundle(s) / APK(s) > Build APK(s)`
5. Install on target devices

#### Required Permissions
The app will request these permissions on first launch:
- **Phone State** - Monitor call states
- **SMS** - Read and send SMS messages
- **Call Log** - Access call history
- **Location** - Network operator information
- **Storage** - Log file storage
- **Notification** - Display service notifications

### 4. Web Admin Access

#### Development (Replit)
1. Click the Run button
2. Access via the Replit web interface
3. Login with Firebase admin credentials

#### Production Deployment
Deploy to shared PHP hosting (compatible with Hostinger, cPanel, etc.)

## 🌐 Deployment Guide

### Shared Hosting Deployment (Recommended)

#### Step 1: Prepare Files
```bash
# Create deployment folder
mkdir ermdt-deploy
cd ermdt-deploy

# Copy web-admin files
cp -r web-admin/* .
```

#### Step 2: Upload to Hosting
1. **cPanel/Hostinger**:
   - Upload all files to `public_html/ermdt/`
   - Ensure `.htaccess` file is included
   - Set permissions: `chmod 644 *.html *.js *.css`

2. **FTP Upload**:
   ```bash
   # Upload entire web-admin folder contents
   # Maintain directory structure
   ```

#### Step 3: Configure Domain
1. **Subdomain**: Create `ermdt.yourdomain.com`
2. **Subdirectory**: Access via `yourdomain.com/ermdt/`

#### Step 4: Test Deployment
1. Visit your deployed URL
2. Test Firebase authentication
3. Verify all features work correctly

### Replit Deployment

#### Static Hosting
1. Use Replit's deployment features
2. Deploy the `web-admin` folder as static site
3. Configure custom domain if needed

#### Reserved VM (Development)
1. Keep the development environment active
2. Use for testing and development
3. Deploy to production when ready

## 🔐 Security Setup

### Firebase Security Rules
Import the provided security rules from `firebase-database-rules.json`:

```json
{
  "rules": {
    "devices": {
      "$deviceId": {
        ".read": "auth != null && (auth.token.email_verified == true || $deviceId == auth.uid)",
        ".write": "auth != null && ($deviceId == auth.uid || root.child('admins').child(auth.token.email).exists())"
      }
    }
    // ... (see full rules in firebase-database-rules.json)
  }
}
```

### Admin Management
1. **Add Admins**: Go to Firebase Authentication > Users
2. **Create Admin**: Add user with email/password
3. **Set Permissions**: Add email to `/admins` node in database:

```json
{
  "admins": {
    "admin@example.com": {
      "email": "admin@example.com",
      "displayName": "System Administrator",
      "role": "admin",
      "isActive": true
    }
  }
}
```

### HTTPS Configuration
- **Development**: Replit provides HTTPS automatically
- **Production**: Ensure hosting provider has SSL certificate
- **Custom Domain**: Configure SSL/TLS properly

## 📱 Android App Installation

### Manual Installation
1. Build APK from Android Studio
2. Transfer to target device
3. Enable "Unknown Sources" in device settings
4. Install APK and grant all permissions

### Mass Deployment
1. **MDM Solutions**: Use enterprise MDM for bulk deployment
2. **ADB Install**: Use Android Debug Bridge for multiple devices
3. **Google Play**: Publish as private app for organization

### First Launch Setup
1. App requests all required permissions
2. Automatic Firebase registration
3. Device appears in admin panel
4. Background service starts monitoring

## 🛠️ Development Commands

### Replit Environment
```bash
# Start development server (automatic via Run button)
cd web-admin && python -m http.server 5000 --bind 0.0.0.0

# Access at: https://YOUR_REPLIT_URL.replit.dev
```

### Android Development
```bash
# Build debug APK
cd android-client && ./gradlew assembleDebug

# Build release APK
cd android-client && ./gradlew assembleRelease

# Install on connected device
cd android-client && ./gradlew installDebug
```

### Firebase Management
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy security rules
firebase deploy --only database

# Backup database
firebase database:get / > backup.json
```

## 📊 Database Structure

### Expected Firebase Structure
See `firebase-database-structure.json` for complete structure:

```json
{
  "devices": {
    "DEVICE_ID": {
      "deviceName": "Samsung Galaxy S21",
      "batteryLevel": 85,
      "isOnline": true,
      "lastSeen": 1704067200000
    }
  },
  "logs": {
    "DEVICE_ID": {
      "LOG_ID": {
        "type": "call|sms|event",
        "timestamp": 1704067200000,
        "phoneNumber": "+1234567890"
      }
    }
  },
  "commands": {
    "DEVICE_ID": {
      "sms": {
        "COMMAND_ID": {
          "phoneNumber": "+1234567890",
          "message": "Hello",
          "status": "pending"
        }
      }
    }
  }
}
```

## 🔧 Troubleshooting

### Common Issues

#### Web Admin Panel
1. **Firebase Connection Issues**:
   - Check firebase-config.js credentials
   - Verify Firebase project settings
   - Ensure database rules allow access

2. **Authentication Problems**:
   - Enable Email/Password in Firebase Auth
   - Add admin emails to `/admins` node
   - Check network connectivity

3. **Hosting Issues**:
   - Verify .htaccess file is uploaded
   - Check file permissions (644 for files, 755 for directories)
   - Ensure HTTPS is enabled

#### Android App
1. **Permissions Denied**:
   - Manually grant all permissions in device settings
   - Reinstall app if permissions are stuck

2. **Firebase Connection Issues**:
   - Check google-services.json file
   - Verify package name matches Firebase project
   - Ensure device has internet connection

3. **Service Not Starting**:
   - Check battery optimization settings
   - Disable battery optimization for the app
   - Verify background app restrictions

### Debug Mode
Enable debug logging in Android app by changing build variant to `debug`.

## 📄 Legal & Compliance

### Intended Use
This tool is designed for:
- ✅ Educational purposes and security research
- ✅ Authorized device management and monitoring
- ✅ IT administration with proper consent
- ✅ Parental control applications (with disclosure)

### Legal Requirements
- **Always obtain proper authorization** before deploying
- **Comply with local privacy laws** (GDPR, CCPA, etc.)
- **Provide clear disclosure** to device users
- **Implement data retention policies**
- **Secure all communications** and data storage

### Data Privacy
- All data is encrypted in transit
- Firebase provides secure data storage
- Implement regular data purging
- Allow users to request data deletion

## 🤝 Support & Contributing

### Getting Help
1. **GitHub Issues**: Report bugs and feature requests
2. **Documentation**: Comprehensive guides and API docs
3. **Community**: Join discussions and share experiences

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Reporting Issues
When reporting issues, include:
- Device information (Android version, model)
- Error logs from Firebase console
- Steps to reproduce the issue
- Expected vs actual behavior

---

**Maintained by**: [@mystery2323](https://github.com/mystery2323)

**Version**: 2.0.0 - Enhanced Web Admin & Android Client

**Last Updated**: January 2025

## 📋 Version History

- **v2.0.0**: Complete rewrite with modern UI, enhanced monitoring, and improved security
- **v1.x**: Legacy version with basic monitoring features

For detailed changelog, see GitHub releases.
