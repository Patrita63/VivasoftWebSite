const {handler} = require('../../lib/feedback-handler.cjs');
export const config = {api:{bodyParser:{sizeLimit:'16kb'}}};
export default handler;
