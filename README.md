# Clear Air Window

A simple campus cricket practice planner that compares PM2.5 readings for nearby grounds.

## Run the demo locally

You do not need to run an individual source file. Use the frontend's npm
development server.

### Fresh checkout

Open PowerShell in the project folder and run:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

When Vite prints its local address, open:

```text
http://localhost:5173
```

If the server is already running, open:

```text
http://127.0.0.1:5173
```

Press `Ctrl+C` in the terminal to stop the server.

### Already installed

If `frontend/node_modules` already exists:

```powershell
cd frontend
npm.cmd run dev
```

The browser output is produced by `frontend/src/main.jsx`, which Vite starts
automatically through `npm run dev`.

The frontend works immediately with seeded readings, including:

- A nearby station with a recent reading
- A distant station with an older reading
- A time selector that changes the recommended ground

## AWS architecture

- **EventBridge** invokes the Lambda every 15 minutes.
- **Lambda** fetches air-quality data from Open-Meteo and stores the latest reading for each ground.
- **DynamoDB** keeps one latest item per ground.
- **Amplify** hosts the React frontend.
- A **Lambda Function URL** exposes a read-only JSON endpoint for the frontend.

## Public GitHub repository

The project contains no AWS keys or account identifiers. Environment files and
build output are ignored. Create a public repository on GitHub, then:

```powershell
git init
git add .
git commit -m "Initial Clear Air Window demo"
git branch -M main
git remote add origin https://github.com/<your-user>/<repository>.git
git push -u origin main
```

The repository can be shared with competition verifiers without exposing credentials.

## Deploy AWS resources

You need the AWS SAM CLI and AWS credentials with permission to create the resources in `template.yaml`.

```powershell
sam build
sam deploy --guided
```

Copy the `ApiUrl` output and set it as `VITE_API_URL` when building the frontend.

```powershell
cd frontend
npm.cmd install
npm.cmd run build
```

For local demo mode, leave `VITE_API_URL` unset.

## Deploy frontend with Amplify Hosting

1. In the AWS Console, open **Amplify > Hosting > Get started**.
2. Choose **GitHub**, authorize AWS Amplify, and select the public repository and `main` branch.
3. Keep the detected `amplify.yml` build settings.
4. Add an environment variable named `VITE_API_URL` with the `ApiUrl` SAM output.
5. Deploy. Amplify will build `frontend/dist` and provide a public HTTPS URL.

If you do not have a backend yet, the frontend still works with demo data.

## AWS credentials

No credentials are needed to run the local demo. Credentials are only needed
when you run `sam deploy` or create the Amplify app. Never commit AWS access
keys, secrets, `.env` files, or Amplify credentials to the public repository.
