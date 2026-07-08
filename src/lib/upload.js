import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage";

//The purpose of Promise, resolve, and reject here is to convert Firebase's event/callback-based API into a Promise-based API so that you can use await when calling this method
//without promise upload method immediately returns undefined
//And a few seconds later, when the upload finishes, the callback runs:

// getDownloadURL(...).then((url) => {
//     return url;
// });

// But that return url only returns from the callback function—it does not return from upload() because upload() already finished.
//Promise is an object that represents the eventual completion or failure of an asynchronous operation and its resulting value.

// So we make the method asynchronous by using Promise, so the upload method can wait for the upload to complete before returning the URL but execute the callback function in the background.

//1. Callback API: "Give me a function, and I'll call it later."
// It is a older way of handling asynchronous operations, which is used here(so we use Promise)

//2. Promise API: "I'll give you a Promise now. You can await it until it's finished."
// It is a newer way of handling asynchronous operations, where we can use await to wait for the promise to resolve
//Promise keyword is not necessary to use, it is just a keyword to indicate that the function returns a promise

const upload = async(file) => {
    return new Promise((resolve, reject) => {
        const storage = getStorage();
        const storageRef = ref(storage, `images/${Date.now()}_${file.name}`);

        const uploadTask = uploadBytesResumable(storageRef, file);

        // Register three observers:
        // 1. 'state_changed' observer, called any time the state changes
        // 2. Error observer, called on failure
        // 3. Completion observer, called on successful completion

        //callback function
        uploadTask.on('state_changed',
        (snapshot) => {
            // Observe state change events such as progress, pause, and resume
            // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log('Upload is ' + progress + '% done');
            switch (snapshot.state) {
            case 'paused':
                console.log('Upload is paused');
                break;
            case 'running':
                console.log('Upload is running');
                break;
            }
        }, 
        //if something goes wrong in upload , so the reject tell the upload is failed
        (error) => {
            console.log(error);
            reject(error);
        },
        //The purpose of a callback is usually not to return a value to the caller. It's to execute some code when an event or operation occurs.
        () => {
            //resolve tells the upload is successful
            // Handle successful uploads on complete
            // For instance, get the download URL: https://firebasestorage.googleapis.com/...
            getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
                resolve(downloadURL);
            });
        }
        )
    });
}

export default upload;


// Actually, only scheduling the callback is asynchronous.

// Once the callback begins executing, everything inside it runs synchronously unless it itself performs asynchronous operations (like fetch, another setTimeout, etc.).
//Eg:
//here whatever is inside setTimeout runs synchronously
/*
console.log("Start");

setTimeout(() => {
  let sum = 0;
  for (let i = 0; i < 1000000000; i++) {
    sum += i;
  }

  console.log("End");
}, 0);

console.log("After");
*/


/*
When do you NOT need new Promise()?

If the API already returns a Promise.

For example:

const data = await fetch(url);

No need for new Promise() because fetch() already returns one.

Or:

const doc = await getDoc(docRef);

getDoc() already returns a Promise.


Why is uploadBytesResumable() different?

uploadBytesResumable() returns an UploadTask, not a Promise.

const uploadTask = uploadBytesResumable(...);

To know when it finishes, Firebase asks you to provide callbacks:

uploadTask.on(
    'state_changed',
    progressCallback,
    errorCallback,
    completeCallback
);

Since this API is callback-based, you wrap it inside a Promise so that the rest of your code can use modern await syntax.
*/