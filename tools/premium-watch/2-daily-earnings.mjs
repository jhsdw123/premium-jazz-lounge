const fs = await import("node:fs/promises");
const task = await taskSpace(6); const page = task.page("p1");
const {H,base,url} = JSON.parse(await fs.readFile("/private/tmp/claude-501/-Users-dexter/4a8a8237-fee0-4c31-b800-db5bb0ce234d/scratchpad/yt-base.json","utf8"));
const hdr = {}; for (const k of Object.keys(H)) if (/^(authorization|x-goog|x-youtube|content-type|x-origin)/i.test(k)) hdr[k]=H[k];
for (const tp of ["ANALYTICS_TIME_PERIOD_TYPE_LAST_90_DAYS","ANALYTICS_TIME_PERIOD_TYPE_NINETY_DAYS","ANALYTICS_TIME_PERIOD_TYPE_LAST_365_DAYS","ANALYTICS_TIME_PERIOD_TYPE_YEAR"]) {
  const body = JSON.parse(JSON.stringify(base)); body.fetchingType="FETCHING_TYPE_FOREGROUND";
  body.screenConfig.timePeriod = {timePeriodType: tp};
  body.cardConfigs=[{tableCardConfig:{dimension:"DAY",metrics:["TOTAL_ESTIMATED_EARNINGS","AD_EARNINGS","SUBSCRIPTION_EARNINGS","EXTERNAL_YOUTUBE_RED_WATCH_TIME_HOURS","EXTERNAL_WATCH_TIME"],order:"ANALYTICS_TABLE_CARD_ORDER_TOP_METRIC",maxRowCount:400}}];
  const res = await page.fetch(url,{method:"POST",headers:hdr,body:JSON.stringify(body),timeout:30000});
  console.log(tp, res.status, res.body.length);
  if (res.status===200 && res.body.length>20000){ await fs.writeFile("/private/tmp/claude-501/-Users-dexter/4a8a8237-fee0-4c31-b800-db5bb0ce234d/scratchpad/yt-day-long.json", res.body); break; }
}
