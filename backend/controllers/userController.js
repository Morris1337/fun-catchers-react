const { getUsers, createUser } = require('../models/userModel');

async function handleGetUsers(req, res) {
  try {
    const users = await getUsers();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
}

async function handleCreateUser(req, res) {
  const { name, email } = req.body;
  try {
    const newUser = await createUser(name, email);
    res.json(newUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  handleGetUsers,
  handleCreateUser
};
