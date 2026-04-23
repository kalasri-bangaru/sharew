# 🚀 Deploying ShareWheels to Production

Follow these steps to host your application permanently on the web using **Firebase App Hosting**.

## 1. Prepare your Code
Ensure your code is pushed to a **GitHub** repository.
1. Create a new repository on GitHub.
2. In your terminal, run:
   ```bash
   git remote add origin <your-github-repo-url>
   git add .
   git commit -m "Initial commit for deployment"
   git push -u origin main
   ```

## 2. Set Up Firebase App Hosting
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project: `studio-2554982321-35225`.
3. In the left sidebar, go to **Build > App Hosting**.
4. Click **Get Started** and connect your GitHub account.
5. Select the repository you just created.
6. **Deployment Settings**: 
   - App Hosting will automatically detect **Next.js**.
   - Use the default settings for the root directory.

## 3. Configure Environment Variables
Your app requires an API key for routing (OpenRouteService).
1. In the App Hosting setup (or under the "Settings" tab of your rollout later):
2. Add a new Environment Variable:
   - **Key**: `NEXT_PUBLIC_ORS_API_KEY`
   - **Value**: Your actual OpenRouteService API key.
3. Click **Finish and Deploy**.

## 4. Update Firebase Security Rules
Ensure your production database is secure but accessible:
1. Go to **Build > Firestore Database > Rules**.
2. Ensure they match the `firestore.rules` file in your project.
3. Click **Publish**.

## 5. Enable Authentication
1. Go to **Build > Authentication > Sign-in method**.
2. Ensure **Email/Password** is enabled.
3. Add your production domain to the **Authorized domains** list (Firebase does this automatically for App Hosting subdomains).

## 6. Accessing the App
Once the rollout is complete, Firebase will provide you with a permanent `https://...` URL. You can use this link on any device at any time!
