const mongoose = require('mongoose')



function connectToDB() {

      mongoose.connect(process.env.MONGODB_URI)
      .then(() => {
        console.log('server is connected to DB')

      })
      .catch((err) => {
        console.error('Error connecting to MongoDB:')
        process.exit(1)
      })
}


module.exports = connectToDB    