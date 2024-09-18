'use server'
import { PutObjectCommand, S3Client , ListObjectsCommand, GetObjectCommand, DeleteObjectCommand} from "@aws-sdk/client-s3";

const s3Client = new S3Client({
    region: process.env.AWS_S3_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
})

// delete an object
export const deleteObject = async (userName, fileName) => {
  if(!userName || !userName.length) return {
    error: true,
    message: "Error: issue with your current identity user name."
  }
  const folder = userName.replaceAll(' ', '').toLowerCase();

  const input = {
    "Bucket": process.env.AWS_BUCKET,
    "Key": folder + '/' + fileName
  };
  try{
    const command = new DeleteObjectCommand(input);
    const response = await s3Client.send(command);
    const meta = response.$metadata;
    if (meta.httpStatusCode !== 200 && meta.httpStatusCode !== 204)
      throw new Error(
        `Error deleting scenarios, with status: ${meta.httpStatusCode}`
      );

    return {
      status: meta.httpStatusCode,
      message: "Scenarios successfully deleted."
    };

  } catch (err) {
    return {
      error: true, 
      message: JSON.stringify(err)
    }
  }
}

// retrieve a specific object
export const getObject = async( userName, fileName) => {
  console.log(userName, fileName)
  if(!userName || !userName.length) return {
    error: true,
    message: "Error: issue with your current identity user name."
  }
  const folder = userName.replaceAll(' ', '').toLowerCase();  
  const input = {
    Bucket: process.env.AWS_BUCKET,
    Key: folder+ '/' + fileName,
  }
  const promise = new Promise(async (resolve, reject) => {
    try{
      const command = new GetObjectCommand(input);
      const response = await s3Client.send(command);

      const meta = response.$metadata;
      if (meta.httpStatusCode !== 200)
        throw new Error(
          `Error fetching scenario, with status: ${meta.httpStatusCode}`
        );
      let responseDataChunks = []
      response.Body.once('error', err => reject(err)) // Handle an error while streaming the response body
      response.Body.on('data', chunk => responseDataChunks.push(chunk))
      response.Body.once('end', () => resolve({// Once the stream has no more data, join the chunks into a string and return the string
        status: meta.httpStatusCode,
        scenario: JSON.parse(responseDataChunks.join('')),
        message: "Scenario successfully fetched."
      }))
    } catch (err) {
      return reject({
        error: true, 
        message: JSON.stringify(err),
      });
    }
  });
  return promise;
}

// retrieve all objects for a specified path
export const listObjects = async(userName) => {
  if(!userName || !userName.length) return {
    error: true,
    message: "Error: issue with your current identity user name."
  }
  const folder = userName.replaceAll(' ', '').toLowerCase();  
  // Max supported is 1,000 but limiting to 100 per user
  const input = {
    "Bucket": `${process.env.AWS_BUCKET}`,
    "Prefix": `${folder}`,
    "MaxKeys": '100'
  };
  try{
    const command = new ListObjectsCommand(input);
    const response = await s3Client.send(command);
    const meta = response.$metadata;
    if (meta.httpStatusCode !== 200)
      throw new Error(
        `Error listing scenarios, with status: ${meta.httpStatusCode}`
      );
    return {
      status: meta.httpStatusCode,
      scenarios: response.Contents && response.Contents.length > 0 ? response.Contents.map(c => {return {...c, Key: c.Key.split('/')[1] } } ): [],
      message: "Scenarios successfully fetched."
    };
  } catch (err) {
    return {
      error: true, 
      message: JSON.stringify(err)};
  }
}

// store in s3 JSON objects with path 
export const putObject = async (userName, scenarioName, scenario ) => {
  if(!userName || !userName.length) return {
    error: true,
    message: "Error: issue with your current identity user name."
  }
  const folder = userName.replaceAll(' ', '').toLowerCase();  
  try {
    const response = await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET,
        Key: folder + '/' + scenarioName,
        Body: JSON.stringify(scenario),
        ACL: "private",
      })
    );
    const meta = response.$metadata;
    if (meta.httpStatusCode !== 200)
      throw new Error(
        `Error saving scenario, with status: ${meta.httpStatusCode}`
      );

    return {
      status: meta.httpStatusCode,
      response: response,
      message: "Nice! Scenario successfully saved."
    };
  } catch (err) {
    return {
      error: true, 
      message: JSON.stringify(err)};
  }
}