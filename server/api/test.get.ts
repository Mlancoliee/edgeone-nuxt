export default defineEventHandler(async event => {
  // ... 在这里做任何你想做的事情
  const headers = event.node.req.headers['eo-connecting-geo'];
  //不能使用  event.headers.get("eo-connecting-geo");

  return headers;
});
