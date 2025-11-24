# Build frontend
cd client
npm i
npm run build

# Deploy to server
cd ../
rm -rf server/dist
cp -r client/dist server/dist

# Run server
cd server
npm i
node index.js