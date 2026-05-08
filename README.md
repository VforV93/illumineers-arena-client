# illumineers-arena-client

Web client to use with the illumineers-arena engine.

## Table of Contents
- [Contributing](#contributing)
- [Development Quickstart](#development-quickstart)
- [Environment Variables](#environment-variables)
- [Docker Development](#docker-development)
- [Production Deployment](#production-deployment)
- [API Endpoints](#api-endpoints)

### Contributing
For details on how to get started adding cards, see the [wiki](https://github.com/SWU-Karabast/forceteki/wiki).

## Development Quickstart
Follow these instructions to get to the point of being able to run the client and connect to a default game. These instructions assume you have a [server](https://github.com/VforV93/illumineers-arena) running locally.
 
### Prerequisites
- Node.js 18 or higher
- npm
- A running instance of [illumineers-arena server](https://github.com/VforV93/illumineers-arena)

### Install Dependencies

```bash
# Install node dependencies
npm install

# Run the development server
npm run dev
```

Once this is running you can go to http://localhost:3000 to get to the home page. 

### Testing Multiplayer

To start a game with 2 players:
1. Open one tab to http://localhost:3000, click login and choose one user
2. Open another tab in a different browser (or InPrivate/Incognito) and login as the second user
3. Create a game with one of the two players
4. Join with the other player and start the game

The state updater is currently set to log game state updates to the console as they are received.

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```bash
# Backend API URL
NEXT_PUBLIC_ROOT_URL=http://localhost:4000

# Authentication (Discord OAuth)
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
NEXTAUTH_SECRET=your_nextauth_secret_key

```

### Environment Variable Details

- `NEXT_PUBLIC_ROOT_URL`: The URL of your illumineers-arena backend server
- `DISCORD_CLIENT_ID`: Your Discord application client ID for OAuth
- `DISCORD_CLIENT_SECRET`: Your Discord application client secret
- `NEXTAUTH_SECRET`: Secret key for NextAuth.js session encryption (generate with `openssl rand -base64 32`)

## Docker Development

### Building the Docker Image

```bash
docker build -t illumineers-arena-frontend .
```

### Running with Docker

```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_ROOT_URL=http://localhost:4000 \
  -e DISCORD_CLIENT_ID=your_client_id \
  -e DISCORD_CLIENT_SECRET=your_client_secret \
  -e NEXTAUTH_SECRET=your_secret \
  illumineers-arena-frontend
```

### Corporate Network Setup

If you're behind a corporate proxy (e.g., ZScaler), uncomment the certificate lines in the Dockerfile and place your `zscaler.pem` certificate in the root directory before building.

## Production Deployment

### DigitalOcean Container Registry

The project includes a deployment script for DigitalOcean:

1. Install [doctl](https://docs.digitalocean.com/reference/doctl/how-to/install/) CLI tool
2. Authenticate with DigitalOcean:
   ```bash
   doctl auth init --context buzzo-token
   ```
   When prompted, paste a [personal access token](https://docs.digitalocean.com/reference/api/create-personal-access-token/) from [DigitalOcean → API → Tokens/Keys](https://cloud.digitalocean.com/account/api/tokens).

   **Changing or renewing the token** (expired/revoked token, rotation, `401`): create a new token in the same Tokens/Keys page, then run `doctl auth init --context buzzo-token` again—this replaces the credential stored for that context. Confirm it works:

   ```bash
   doctl account get --context buzzo-token
   ```
   **Cleanup:** Drop contexts you no longer use on this machine:
   ```bash
   doctl auth list
   doctl auth remove --context <context-name>
   ```
   After rotating tokens, revoke the old personal access token in [Tokens/Keys](https://cloud.digitalocean.com/account/api/tokens) so it cannot be reused.

3. Create a `.env.production` file with your production environment variables
4. Run the deployment script:
   ```bash
   ./deploy-frontend.sh
   ```

### Deployment Script Configuration

Edit `deploy-frontend.sh` to customize:
- `REGISTRY_NAME`: Your DigitalOcean registry name (default: `illumineers-arena`)
- `IMAGE_NAME`: The Docker image name (default: `illumineers-arena-frontend`)
- `VERSION`: Image version tag (default: `v1.0.10`)
- `DOCTL_CONTEXT`: Your doctl authentication context

## API Endpoints

### Health Check

The application exposes a health check endpoint for monitoring:

- **Endpoint**: `/api/health`
- **Method**: GET
- **Response**: 
  ```json
  {
    "status": "ok",
    "timestamp": "2025-11-13T12:00:00.000Z"
  }
  ```

This endpoint is used by Docker's health check mechanism and can be used by load balancers or monitoring tools.
