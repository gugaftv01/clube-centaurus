// Configuração do Firebase do Clube Centaurus.
// Enquanto estiver null, a agenda aparece vazia e o painel Maranata avisa que falta configurar.
// Para ligar: troque null pelo bloco que o Firebase mostra em "Adicionar app da Web", assim:
// export const firebaseConfig = {
//   apiKey: "...",
//   authDomain: "....firebaseapp.com",
//   projectId: "...",
//   storageBucket: "...",
//   messagingSenderId: "...",
//   appId: "..."
// };
// Esses dados não são senha: o Firebase foi feito para eles ficarem no site.
// Quem pode editar é decidido nas regras do Firestore, pelo e-mail.
export const firebaseConfig = {
  apiKey: "AIzaSyDeueWZxjf0WrCKGIurLDf9lCEkR-6lJ_M",
  authDomain: "clube-centaurus.firebaseapp.com",
  projectId: "clube-centaurus",
  storageBucket: "clube-centaurus.firebasestorage.app",
  messagingSenderId: "855131849427",
  appId: "1:855131849427:web:55b758c941e7cbb4b8ca26"
};

// Chave pública das notificações (Web Push / VAPID), do Firebase > Configurações do projeto > Cloud Messaging.
// É pública (pode ficar no site). Enquanto estiver vazia, o site não registra os aparelhos.
export const vapidKey = '';
