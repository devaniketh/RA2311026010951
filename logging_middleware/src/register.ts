import axios from "axios";

const register = async () => {
  try {
    const response = await axios.post(
      "http://20.244.56.144/evaluation-service/register",
      {
        email: "ad2802@srmist.edu.in",
        name: "Aniketh Deb",
        mobileNo: "7005630736",
        githubUsername: "devaniketh",
        rollNo: "RA2311026010951",
        accessCode: "QkbpxH"
      },
      {
        headers: {
          "Content-Type": "application/json"
        },
        timeout: 15000
      }
    );

    console.log(response.data);
  } catch (error: any) {
    console.log(error.response?.data);
    console.log(error.message);
  }
};

register();