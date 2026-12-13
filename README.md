# Shibatype

[https://shibatype.jaimexu.dev](https://shibatype.jaimexu.dev)

Customizable typing test website with a leaderboard, shop, user-authentication, and selectable themes.

## Tech Stack

- **Frontend**: React, TypeScript, Material-UI, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript, MongoDB
- **Authentication**: Email and password with server-side sessions (express-session, MongoDB store)
- **Deployment**: Docker Compose on a home server, frp tunnel, GitHub Actions

### Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/jaimexu8/shibatype.git
   cd shibatype
   ```

2. **Install dependencies**

   ```bash
   cd client
   npm install

   cd ../server
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory following `.env.example`.

4. **Start development servers**

   ```bash
   docker-compose up --build
   ```

### Production

The production stack runs on a home server behind CGNAT. `docker-compose.yml`
starts MongoDB, the API, Caddy (serving the client and proxying `/api`) and
frpc, which tunnels `shibatype.jaimexu.dev` to the frps relay on the GCP VM.
The VM's Caddy terminates TLS and forwards the host to frps.

```bash
# .env needs SESSION_SECRET and FRP_AUTH_TOKEN
docker compose up -d --build
```
