import express from 'express'
import client from '../config.js';
import { ObjectId } from 'mongodb';
import { upload } from '../Middleware/multer.js';
import cloudinary from '../Middleware/cloudnairy.js';
const router = express.Router()
const myDB = client.db("HealthMate");
const Reports = myDB.collection("reports");
import jwt from 'jsonwebtoken'


router.post('/addReport', async (req, res) => {
    try{
    let authToken = req.headers['authorization'].split(' ')[1];
    let decoded = jwt.verify(authToken, process.env.SECRET);
    console.log(decoded)
    const {
        fullName,
        age,
        gender,
        contact,
        reportTitle,
        labName,
        reportDate,
        reportType,
        doctorName,
        testResults,
        notes,
    } = req.body;
    if (
        !fullName ||
        !age ||
        !reportTitle ||
        !labName ||
        !reportDate ||
        !reportType
    ) {
        return res.send({
            status: 0,
            message: "Please fill all required fields (name, age, title, lab, date, type)",
        });
    }

     const report = {
      fullName,
      age,
      gender,
      contact,
      reportTitle,
      labName,
      reportDate,
      reportType,
      doctorName,
      testResults: Array.isArray(testResults) ? testResults : [],
      notes: notes || "",
      createdBy: decoded._id,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      isDeleted: false,
      status: true,
    };


    const response = await Reports.insertOne(report);
    if (response.insertedId) {
      return res.send({
        status: 1,
        message: "Report added successfully ✅",
        data: report,
      });
    } else {
      return res.send({
        status: 0,
        message: "Something went wrong while saving report",
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      status: 0,
      message: "Server Error",
      error: error.message,
    });
  }
})
router.post('/addReportImg', upload.single('productImage') ,async (req, res) => {
    try{
    let authToken = req.headers['authorization'].split(' ')[1];
  let decoded = jwt.verify(authToken, process.env.SECRET);
  console.log(decoded)
  let imageURL = null
  if(req.file){
    imageURL = await cloudinary.uploader.upload(req.file.path,{
      folder:'reports'
    })
  }

  const reportImg = {
    productImage: imageURL?.secure_url,
    createdBy: decoded._id,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      isDeleted: false,
      status: true,
  }

  const response = await Reports.insertOne(reportImg)
 if (response.insertedId) {
      return res.send({
        status: 1,
        message: "Report added successfully ✅",
        data: reportImg,
      });
    } else {
      return res.send({
        status: 0,
        message: "Something went wrong while saving report",
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      status: 0,
      message: "Server Error",
      error: error.message,
    });
  }
})

router.get("/myReports", async (req, res) => {
  try {
    if (!req.headers["authorization"]) {
      return res.status(401).json({ status: 0, message: "No token provided" });
    }
    const authToken = req.headers["authorization"].split(" ")[1];
    const decoded = jwt.verify(authToken, process.env.SECRET);
    const cursor = Reports.find({
      createdBy: decoded._id,
      isDeleted: false,
      deletedAt: null,
    }).sort({ createdAt: -1 }); 

    const response = await cursor.toArray();

   
    if (response.length > 0) {
      return res.json({
        status: 1,
        total: response.length,
        message: "Reports fetched successfully ✅",
        data: response,
      });
    } else {
      return res.json({
        status: 0,
        message: "No reports found for this user",
        data: [],
      });
    }
  } catch (error) {
    console.error("Error in /myReports:", error);
    return res.status(500).json({
      status: 0,
      message: "Server error",
      error: error.message,
    });
  }
});


router.post("/deleteReport/:id", async (req, res) => {
  try {
    if (!req.headers["authorization"]) {
      return res.status(401).json({
        status: 0,
        message: "No token provided",
      });
    }

    const authToken = req.headers["authorization"].split(" ")[1];
    const decoded = jwt.verify(authToken, process.env.SECRET);
    const reportId = new ObjectId(req.params.id);
    const report = await Reports.findOne({
      _id: reportId,
      createdBy: decoded._id,
      isDeleted: false,
    });

    if (!report) {
      return res.status(404).json({
        status: 0,
        message: "Report not found or already deleted",
      });
    }
    const result = await Reports.updateOne(
      { _id: reportId, createdBy: decoded._id },
      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
          status: false,
        },
      }
    );

    if (result.modifiedCount > 0) {
      return res.status(200).json({
        status: 1,
        message: "Report soft deleted successfully 🗑️",
      });
    } else {
      return res.status(400).json({
        status: 0,
        message: "Unable to delete report, please try again",
      });
    }
  } catch (error) {
    console.error("Soft Delete Error:", error);
    return res.status(500).json({
      status: 0,
      message: "Internal server error",
      error: error.message,
    });
  }
});


// router.put('/product/:id', async (req, res) => {
//     // const query = {id : new ObjectId(req.params.id)}
//     // const update = { title: req.body.title, description: req.body.description }
//     const result = await Products.updateOne(
//         { _id: new ObjectId(req.params.id) },
//         {
//             $set: {
//                 title: req.body.title,
//                 description: req.body.description,
//                 price: req.body.price,
//                 category: req.body.category,
//                 productType: req.body.productType,
//                 updatedAt: Date.now(),
//             }
//         },
//         {}
//     )

//     if (result) {
//         return res.send({
//             status: 1,
//             message: 'product updated successfully'
//         })
//     } else {
//         return res.send({
//             status: 0,
//             message: "something went wrong"
//         })

//     }
// })

// router.get('/product/:id', async (req, res) => {
//     const product = await Products.findOne({ _id: new ObjectId(req.params.id), status: true, isDeleted: false, deletedAt: null })
//     if (product) {
//         return res.send(product)
//     } else {
//         return res.send({
//             status: 0,
//             message: 'product not found'
//         })
//     }
// })

// router.post('/favourite/:productId', async (req, res) => {
//     try {
//         // let decoded = jwt.verify(req.cookies.token, process.env.SECRET);
//         let product = await Products.findOne({ _id: new ObjectId(req.params.productId), status: true, isDeleted: false, deletedAt: null })
//         if (!product) {
//             return res.status(404).send({
//                 status: 0,
//                 message: "product not found"
//             })
//         }
//         let favourite = await Favourites.insertOne({
//             //   userId: decoded._id,
//             productId: req.params.productId
//         })
//         return res.status(200).send({
//             status: 1,
//             message: "added to favourite"
//         })
//     } catch (error) {
//         return res.status(500).send({
//             status: 0,
//             error: error,
//             message: "Internal Server Error"
//         })
//     }

// })

// // router.get('/cart/:userId', (request, res) => {
// //   res.send('this is cart')
// // })

// // router.post('/checkout/:cartId', (request, res) => {
// //   res.send('order placed succesfully')
// // })

export default router;