// 부산 라이드 전용 Firebase 프로젝트의 설정값을 넣는 곳. 이 값은 앱에 원래 공개로 들어가는 값이고, 실제 보호는 보안 규칙(database.rules.json)이 한다.
// READY가 false면 시험 모드(같은 브라우저의 탭끼리만 연결). 주소에 ?test를 붙여도 시험 모드.
export const READY = true;
export const firebaseConfig = {
  apiKey: "AIzaSyA2o1IVuc-8QZ5B8Guz3TYlJTbizI5Lel8",
  authDomain: "busan-ride.firebaseapp.com",
  databaseURL: "https://busan-ride-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "busan-ride",
  storageBucket: "busan-ride.firebasestorage.app",
  messagingSenderId: "1072208109103",
  appId: "1:1072208109103:web:dc2fbec6b95a496f38f0da"
};
