const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-do-not-use-in-prod';

async function hashPassword(password) {
    return await bcrypt.hash(password, SALT_ROUNDS);
}

async function comparePassword(inputPassword, storedHash) {
    return await bcrypt.compare(inputPassword, storedHash);
}

function generateToken(user) {
    // Payload: user ID, email, role, name, title
    const payload = {
        userId: user.USER_ID,
        email: user.EMAIL,
        role: user.ROLE,
        name: user.FIRST_NAME ? `${user.FIRST_NAME} ${user.LAST_NAME}` : user.EMAIL,
        title: user.TITLE || 'User'
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
}

function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (err) {
        return null;
    }
}

module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken
};
