const env=process.env;
const isPreview=['deploy-preview','branch-deploy'].includes(env.CONTEXT||'') || Boolean(env.BRANCH && env.BRANCH!=='main');
const hideDrafts=env.ELEVENTY_ENV==='production' && env.BRANCH!=='Staging';
module.exports={isPreview,hideDrafts};
