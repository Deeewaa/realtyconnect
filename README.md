# RealtyConnect

## Project Setup and Execution

### Prerequisites
- Node.js (v18+)
- pnpm package manager
- MongoDB Community Server

### Quick Start

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/RealtyConnect.git D:/RealtyConnect
   cd D:/RealtyConnect
   ```

2. **Initial Setup**
   Run the `setup.bat` script to install dependencies:
   ```bash
   setup.bat
   ```
   This script will:
   - Check for required tools
   - Install backend dependencies
   - Install frontend dependencies
   - Create `.env` files with default configurations

3. **Configuration**
   - Edit `D:/RealtyConnect/backend/.env` with your specific configurations
     - Update `MONGODB_URI`
     - Set `JWT_SECRET`
     - Configure Supabase credentials
   - Edit `D:/RealtyConnect/frontend/.env` as needed

4. **Running the Project**
   Use the `run.bat` script to start both backend and frontend:
   ```bash
   run.bat
   ```
   This will:
   - Start the backend server (usually on port 5000)
   - Start the frontend development server (on port 3000)
   - Open the application in your default browser

### Manual Startup

#### Backend
```bash
cd D:/RealtyConnect/backend
pnpm dev
```

#### Frontend
```bash
cd D:/RealtyConnect/frontend
pnpm dev
```

## Project Structure
- `backend/`: Express.js server
  - `src/`: Source code
  - `server.js`: Main server entry point
- `frontend/`: React with Vite
  - `src/`: React components and pages
  - `vite.config.ts`: Vite configuration

## Environment Variables
- Backend `.env`:
  - `MONGODB_URI`: MongoDB connection string
  - `JWT_SECRET`: JWT authentication secret
  - `CLIENT_URL`: Frontend application URL
  - `SUPABASE_URL` and `SUPABASE_ANON_KEY`: Supabase credentials

- Frontend `.env`:
  - `VITE_API_URL`: Backend API base URL
  - `VITE_CLIENT_URL`: Frontend application URL

## Troubleshooting
- Ensure MongoDB is running
- Check that all dependencies are installed
- Verify environment variable configurations
- Restart the application if configuration changes are made

## Contributing
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License
Distributed under the MIT License. See `LICENSE` for more information.
