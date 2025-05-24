require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;

// Enable CORS for your deployed frontend
app.use(cors({
  origin: ['https://plant-care-tracker-78902.web.app'],
  credentials: true
}));

app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.90j6q9g.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // await client.connect();

    const plantsCollection = client.db("plantCareDB").collection("plants");

    app.post('/plants', async (req, res) => {
      const newPlant = req.body;

      const result = await plantsCollection.insertOne(newPlant);
      res.send(result);
    });

    app.get('/all-plants', async (req, res) => {
      const result = await plantsCollection.find().toArray();
      res.send(result);
    });


    app.get('/plants', async (req, res) => {
      const email = req.query.email;
      const result = await plantsCollection.find({ userEmail: email }).toArray();
      res.send(result);
    });

    app.put('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedPlant = req.body;
      const updatedDoc = {
        $set: updatedPlant
      }
      const result = await plantsCollection.updateOne(filter, updatedDoc, options);
      res.send(result)
    });

    app.get('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await plantsCollection.findOne(query);
      res.send(result);
    });

    app.delete('/plants/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await plantsCollection.deleteOne(query);
      res.send(result);
    })

    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Plant Care Tracker Server is Running!');
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
