const express = require('express');
const mysql = require('mysql2');
const app = express();
const multer = require('multer');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images/');
    },
    filename: (req, file, cb)=>{
        cb(null,file.originalname);
    }
});
const upload = multer({ storage: storage });

// Create MySQL connection 
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'nauF0226AAbb',
    database: 'student_db'
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Set up view engine 
app.set('view engine', 'ejs');
//  enable static files 
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false })); // Middleware to parse URL-encoded bodies

//define routes
app.get('/', (req, res) => {
    const sql = "SELECT student_id, name, DATE_FORMAT(dob, '%d %b %Y') AS dob, contact, image FROM student";
    // Fetch data from MySQL
    connection.query(sql, (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving students');
        }
        // Render HTML page with data
        res.render('index', { students: results });
    });
});

app.get('/student/:id', (req, res) => {
    // Extract the student ID from the request parameters
    const student_id = req.params.id;
    const sql = 'SELECT * FROM student WHERE student_id = ?';
    // Fetch data from MySQL based on the student ID
    connection.query(sql, [student_id], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving student by ID');
        }
        // Check if any student with the given ID was found
        if (results.length > 0) {
            // Render HTML page with the student data
            res.render('student', { students: results[0] });
        } else {
            // If no student with the given ID was found
            res.send('Student not found');
        }
    });
});

app.get('/addStudent', (req, res) => {
    res.render('addStudent');
});
app.post('/addStudent', upload.single('image'), (req, res) => {
    // Extract student data from the request body
    const { name, dob, contact } = req.body;
    let image;
    if (req.file) {
        image = req.file.filename; // Get the filename of the uploaded image
    }else {
        image = null; // Set image to null if no file was uploaded
    }
    const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
    // Insert the new student into the database
    connection.query(sql, [name, dob, contact, image], (error, results) => {
        if (error) {
            // Handle any error that occurs during the database operation
            console.error("Error adding student:", error);
            res.send('Error adding student');
        } else {
            // Send a success response
            res.redirect('/');
        }
    });
});

app.get('/updateStudent/:id', (req,res) => {
  const student_id = req.params.id;
  const sql = 'SELECT * FROM student WHERE student_id = ?';
  // Fetch data from MySQL based on the student ID
  connection.query( sql , [student_id], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message); 
      return res.send('Error retrieving student by ID'); 
    }
    // Check if any student with the given ID was found
    if (results.length > 0) {
      // Render HTML page with the student data
      res.render('updateStudent', { students: results[0] });
    } else {
      // If no student with the given ID was found, render a 404 page or handle it accordingly
      res.send('Student not found');
    }
  });
});
app.post('/updateStudent/:id',upload.single('image'), (req, res) => {
  const student_id = req.params.id;
  // Extract student data from the request body
  const { name, dob, contact } = req.body;
  let image;
  if (req.file) {
      image = req.file.filename; // Get the filename of the uploaded image
  }else {
      image = null; // Set image to null if no file was uploaded
  }
  const sql = 'UPDATE student SET name = ? , dob = ?, contact = ?, image = ? WHERE student_id = ?';
  // Update the student in the database
  connection.query( sql , [name, dob, contact, image, student_id], (error, results) => {
    if (error) {
      // Handle any error that occurs during the database operation
      console.error("Error updating student:", error);
      res.send('Error updating student');
    } else {
      // Send a success response
      res.redirect('/');
    }
  });
});
app.get('/deleteStudent/:id', (req, res) => {
  const student_id = req.params.id;
  const sql = 'DELETE FROM student WHERE student_id = ?';
  connection.query( sql , [student_id], (error, results) => {
    if (error) {
      // Handle any error that occurs during the database operation
      console.error("Error deleting student:", error);
      res.send('Error deleting student');
    } else {
      // Send a success response
      res.redirect('/');
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));