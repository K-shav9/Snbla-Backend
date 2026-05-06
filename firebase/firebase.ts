const firebaseAdmin = require('firebase-admin');
import { firebaseKeys } from "../firebase/firebaseKeys";




firebaseAdmin.initializeApp({
    credential: firebaseAdmin.credential.cert(firebaseKeys),
});

export default firebaseAdmin;
