// node-functions 暂不支持kv
// import edgeoneDriver from '../../preset/edgeone-kv';
// import fsDriver from 'unstorage/drivers/fs';
// export default defineNitroPlugin(() => {
//   const storage = useStorage();

//   const isDev = process.env.NODE_ENV === 'development';

//   const driver = isDev
//     ? fsDriver({
//         base: 'data/db'
//       })
//     : edgeoneDriver({
//         binding: useRuntimeConfig().data.binding
//       });

//   //   挂载 kv
//   storage.mount('data', driver);
// });
