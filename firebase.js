/* Talks to Firebase. These web settings are public by design: the Firestore rules decide who can read or write. */
const CFG={apiKey:"AIzaSyCBVtLzyuFedqtT-zcRd-FqOjmsce4SHuU",authDomain:"young-christian-learners.firebaseapp.com",projectId:"young-christian-learners",appId:"1:435072173461:web:10eb658dfad94b7907a29c"};
export const ADMINS=['wilhelmosabutey2023@gmail.com','wilhelmosabutey@gmail.com'];
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
export async function connect(){
 const [A,U,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
 const app=A.initializeApp(CFG,'daily'),auth=U.getAuth(app);let db;
 try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
 const d=(...p)=>F.doc(db,...p),all=s=>{const o={};s.forEach(x=>o[x.id]=x.data());return o};
 return{
  onUser:f=>U.onAuthStateChanged(auth,u=>f(u?{uid:u.uid,email:u.email,name:u.displayName||'',admin:u.emailVerified&&ADMINS.includes(u.email)}:null)),
  register:(email,pw)=>U.createUserWithEmailAndPassword(auth,email,pw),
  sendLink:email=>U.sendSignInLinkToEmail(auth,email,{url:location.origin+location.pathname,handleCodeInApp:true}),
  isLink:url=>U.isSignInWithEmailLink(auth,url),finishLink:(email,url)=>U.signInWithEmailLink(auth,email,url),
  google:()=>{const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return U.signInWithPopup(auth,p)},
  async logout(){await U.signOut(auth);try{await F.terminate(db);await F.clearIndexedDbPersistence(db)}catch(e){}location.reload()},
  watchMember:(id,f,bad)=>F.onSnapshot(d('members',id),s=>f(s.exists()?s.data():null,s.metadata.fromCache),bad),
  watchProgress:(id,f,bad)=>F.onSnapshot(d('progress',id),s=>f(s.exists()?s.data():{}),bad),
  watchMembers:(f,bad)=>F.onSnapshot(F.collection(db,'members'),s=>f(all(s)),bad),
  watchAllProgress:(f,bad)=>F.onSnapshot(F.collection(db,'progress'),s=>f(all(s)),bad),
  watchVideos:(f,bad)=>F.onSnapshot(d('settings','videos'),s=>f(s.exists()?s.data():{}),bad),setVideo:(k,x)=>F.setDoc(d('settings','videos'),{[k]:x},{merge:true}),
  setMember:(id,x)=>F.setDoc(d('members',id),x,{merge:true}),newMember:(id,x)=>F.setDoc(d('members',id),x),
  setProgress:(id,x)=>F.setDoc(d('progress',id),x,{merge:true}),clearProgress:id=>F.deleteDoc(d('progress',id)),
  addTime:(id,day,sec,visit,open,now)=>F.setDoc(d('progress',id),{days:{[day]:{s:F.increment(sec),n:F.increment(visit),z:now,...(open?{a:open}:{})}}},{merge:true}),
  notes:async id=>all(await F.getDocs(F.collection(db,'notes',id,'days'))),
  setNote:(id,i,x)=>F.setDoc(d('notes',id,'days',String(i)),x),
  async removeMember(id){const n=await F.getDocs(F.collection(db,'notes',id,'days'));await Promise.all(n.docs.map(x=>F.deleteDoc(x.ref)));await F.deleteDoc(d('progress',id));await F.deleteDoc(d('members',id))}}}
