module.exports = {

  prod: process.env.NODE_ENV != 'dev',
  port: process.env.PORT || 3001,

  database: {
    debug: true, // affiche les logs SQL dans la console
    type: "sqlite", // "mysql" ou "sqlite"

    setup: { // sert a executer un fichier sql au demarrage pour creer les tables
      enable: true,
      file: './setup.sql'
    },

    // MySQL configs
    host: "localhost",
    user: "admin",
    password: "password",
    database: "app_db",
    port: 3306,

    // SQLite configs
    filename: 'database.sqlite',
  },

  session: {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: process.env.NODE_ENV == 'prod' }
  },

  cors: {
    origin: ['https://mon-frontend.prod'],
    credentials: true,
  }
  
}