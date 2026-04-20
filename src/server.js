const express = require('express');
const mysql = require('mysql2');
const cors = require("cors");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const app = express();
app.use(cors())
app.use(express.json())

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "l4_training_b"
})



db.connect((err) => {
    if (err) throw err
    console.log("db is connected successfully")
})



app.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const sql = "INSERT INTO `user` (name, email, password) VALUES(?,?,?)";
    db.query(sql, [name, email, hashedPassword], (err) => {
        if (err) return res.status(400).json({ message: 'failed to register' });
        return res.status(200).json({ message: 'registered successfully' });
    })

})

app.post('/login', (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM `user` WHERE email=?";
    db.query(sql, [email], (err, result) => {
        if (err) return res.status(400).json({ message: 'invalid credential' });

        if (result.length === 0) {
            return res.status(400).json({ message: 'invalid credential0' });
        }

        const comparePassword = bcrypt.compare(password, result[0].password);

        if (!comparePassword) {
            return res.status(400).json({ message: 'invalid credential0' });
        }

        const payload = {
            user_id: result[0].id,
            email: result[0].id
        }

        const secret_key= "chatgpt_Honorine@website"

        const token = jwt.sign(payload, secret_key, {expiresIn: '1d'});

        return res.status(200).json({message: "User logged in successfully", token})

    })

})

app.get("/user", (req, res) => {
    const read = "SELECT *FROM user";
    db.query(read, (err, result) => {
        if (err) {
            res.status(500).json({
                message: "error to read the user", err
            })
        }
        else {
            return res.status(200).json({
                result
            });
        }
    })
})

app.put("/user/:id", (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;

    const update = "UPDATE users SET name = ?, email = ? WHERE id = ?";

    db.query(update, [name, email, id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "User not updated",
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: `User ${id} updated successfully`,
            result
        });
    });
});



app.listen(1200, () => {
    console.log("server is  on port 1200")
})
