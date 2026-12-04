import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyCauHPn1ReLW_zL6laAA6VV4LaczLd30lk',
  authDomain: 'chicken-royal-road-25807.firebaseapp.com',
  projectId: 'chicken-royal-road-25807',
  storageBucket: 'chicken-royal-road-25807.firebasestorage.app',
  messagingSenderId: '283597823341',
  appId: '1:283597823341:web:4babe2ca77a84843704e64',
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
