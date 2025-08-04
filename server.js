const mongoose = require('mongoose');
 const userSchema = new mongoose.Schema({
     name: String,
        email: { type: String, unique: true },
        password: String,
 });
 const User = mongoose.model('User', userSchema);
module.exports = User;
require('dotenv').config();    
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const express = require('express');
const app = express()
const bcrypt = require('bcrypt');
const passport = require('passport');
const flash = require('express-flash');
const session = require('express-session');

const initializePassport = require('./passport-config');
const User = require('./models/User');

initializePassport(passport,
  async email => await User.findOne({ email }),
  async id => await User.findById(id)
);


//Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

const users = []  
app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: false}))
app.use(flash() )
app.use(session({
    secret: process.env.SESSION_SECRET,
     resave: false,
    saveUninitialized: false
}))
app.use(passport.initialize());
app.use(passport.session());

app.get('/', (req, res) => {
  res.render('index.ejs', { name : req.user?.name||'Guest' });
})

app.get('/login', (req, res) => {
    res.render('login.ejs')
})

app.post('/login', passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/login',
    failureFlash: true
}))
app.get('/register', (req, res) => {
    res.render('register.ejs')
})
app.post('/register', async(req, res) => {
    try{
        const hashedPassword = await bcrypt.hash(req.body.password, 10)
        const user = new User({
       
            
            name: req.body.name,
            email: req.body.email,
            password: hashedPassword

        });
        await user.save();
        res.redirect('/login')
    } catch (err) {
        console.log(users);
        res.redirect('/register')
    }
})
app.listen(3000)

