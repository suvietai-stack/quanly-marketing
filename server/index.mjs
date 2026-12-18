globalThis.__nitro_main__ = import.meta.url;
import { c as NodeResponse, s as serve } from "./_libs/srvx.mjs";
import { d as defineHandler, H as HTTPError, t as toEventHandler, a as defineLazyEventHandler, b as H3Core } from "./_libs/h3.mjs";
import { d as decodePath, w as withLeadingSlash, a as withoutTrailingSlash, j as joinURL } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import "node:http";
import "node:stream";
import "node:stream/promises";
import "node:https";
import "node:http2";
import "./_libs/rou3.mjs";
function lazyService(loader) {
  let promise, mod;
  return {
    fetch(req) {
      if (mod) {
        return mod.fetch(req);
      }
      if (!promise) {
        promise = loader().then((_mod) => mod = _mod.default || _mod);
      }
      return promise.then((mod2) => mod2.fetch(req));
    }
  };
}
const services = {
  ["ssr"]: lazyService(() => import("./_ssr/index.mjs"))
};
globalThis.__nitro_vite_envs__ = services;
const headers = ((m) => function headersRouteRule(event) {
  for (const [key2, value] of Object.entries(m.options || {})) {
    event.res.headers.set(key2, value);
  }
});
const assets = {
  "/favicon.ico": {
    "type": "image/vnd.microsoft.icon",
    "etag": '"7d9a-4mSHCe5VbanBYlE54tKxcs8Zz3s"',
    "mtime": "2026-12-18T04:10:29.168Z",
    "size": 32154,
    "path": "../public/favicon.ico"
  },
  "/icon-512.png": {
    "type": "image/png",
    "etag": '"d90d-UP4IyUkRtC/OyUZa3DaU9rnV0Cs"',
    "mtime": "2026-12-18T04:10:29.169Z",
    "size": 55565,
    "path": "../public/icon-512.png"
  },
  "/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html": {
    "type": "text/html; charset=utf-8",
    "etag": '"e9-0msWlQLZoGsdVHn5aYRcZwE/oDw"',
    "mtime": "2026-12-18T04:10:29.169Z",
    "size": 233,
    "path": "../public/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html"
  },
  "/manifest.webmanifest": {
    "type": "application/manifest+json",
    "etag": '"156-YQazqEnYO2sweEgBE5bi4FFdSEc"',
    "mtime": "2026-12-18T04:10:29.168Z",
    "size": 342,
    "path": "../public/manifest.webmanifest"
  },
  "/push-sw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d8-W2lClFmR2t00ZIo7niFiQyWSNJY"',
    "mtime": "2026-12-18T04:10:29.169Z",
    "size": 1240,
    "path": "../public/push-sw.js"
  },
  "/downloads/suviet-base-chat.zip": {
    "type": "application/zip",
    "etag": '"6447-MR8R00/QgOzd9R1tnW9YjAMz1cs"',
    "mtime": "2026-12-18T04:10:29.168Z",
    "size": 25671,
    "path": "../public/downloads/suviet-base-chat.zip"
  },
  "/icon-192.png": {
    "type": "image/png",
    "etag": '"36b4-YWcDOSbaLkUhiVoCrebY+LQ8qVE"',
    "mtime": "2026-12-18T04:10:29.168Z",
    "size": 14004,
    "path": "../public/icon-192.png"
  },
  "/assets/AccountsSettings-BYbbdlps.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7272-akhNZfaAsibjvM/H3qPmhC1ArXM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 29298,
    "path": "../public/assets/AccountsSettings-BYbbdlps.js"
  },
  "/assets/AppointmentPermissionSummary-C1aHrFgC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d2b-iYk3KC5ZW9DRvk50BVi7U9QwaWQ"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 3371,
    "path": "../public/assets/AppointmentPermissionSummary-C1aHrFgC.js"
  },
  "/assets/Biz3K-D8_sqCne.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"28317-5eBzMLYCwzPO3EvbTUFl4cYTbEo"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 164631,
    "path": "../public/assets/Biz3K-D8_sqCne.js"
  },
  "/assets/BizDocuments-DVS-N8qt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d020-HzsCtBVh4jBE4hyZzOKkFO35Ues"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 53280,
    "path": "../public/assets/BizDocuments-DVS-N8qt.js"
  },
  "/assets/BizDeadlineEditor-LsfJ5bnP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30aa-BxtVA/vyvCDBAiKQQ2pen2aZWrM"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 12458,
    "path": "../public/assets/BizDeadlineEditor-LsfJ5bnP.js"
  },
  "/assets/BarChart-ccu5ogqa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c3bf-lrKBak4vRjLyKrLvBt8B7FKY/rk"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 377791,
    "path": "../public/assets/BarChart-ccu5ogqa.js"
  },
  "/assets/CartesianGrid-Drrc3VL_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1a66-OIb5oErcPC1VMq0ybkxNvwly+qw"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 6758,
    "path": "../public/assets/CartesianGrid-Drrc3VL_.js"
  },
  "/assets/BizLateRequest-DhbTKNNP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f16-rjB4lZGfwsH+H/VftuHpR0xT8SY"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 3862,
    "path": "../public/assets/BizLateRequest-DhbTKNNP.js"
  },
  "/assets/CenterPlans-BsFRoj1r.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"352a-6sYGDtRPvuMiKXtCIu/npgZZ+E4"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 13610,
    "path": "../public/assets/CenterPlans-BsFRoj1r.js"
  },
  "/assets/ChangePasswordForm-CnEfldqS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"844-ycxpKut5wMeQznKPc7Aqe4+ZhXQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 2116,
    "path": "../public/assets/ChangePasswordForm-CnEfldqS.js"
  },
  "/assets/ChatPanel-BSCoA7vf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d39-2FQ22kx4a4UnU2SveneYCGeQSMM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 19769,
    "path": "../public/assets/ChatPanel-BSCoA7vf.js"
  },
  "/assets/ChipiAssistant-BvwNfmo0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5fee-Bk+1A5SwyLB43SXSqCjrCdra+Xo"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 24558,
    "path": "../public/assets/ChipiAssistant-BvwNfmo0.js"
  },
  "/assets/CommunityFeed-Bq35Xbbt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3fe4-L113llLeGyvLCvXqhQGE4vxJfbo"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 16356,
    "path": "../public/assets/CommunityFeed-Bq35Xbbt.js"
  },
  "/assets/Common-Cxlg9v5k.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62f-g60GYJfV500unfaHG9f+SP4RzWk"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1583,
    "path": "../public/assets/Common-Cxlg9v5k.js"
  },
  "/assets/ConfirmationDialog-Pyq4wmU6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c7-44zRrrRceq4FEPNsia5NXoaOE7k"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1479,
    "path": "../public/assets/ConfirmationDialog-Pyq4wmU6.js"
  },
  "/assets/ContentForm-K_p5FPYY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4491-JaEGkZWjBD5ni/gRw5ZJ6z1trsg"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 17553,
    "path": "../public/assets/ContentForm-K_p5FPYY.js"
  },
  "/assets/DesignAssigneePicker-DS8fpd-c.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1027-2NvJGIu9VwJvZVrEnbOoHmncZIo"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 4135,
    "path": "../public/assets/DesignAssigneePicker-DS8fpd-c.js"
  },
  "/assets/ContentDetail-DtcNUNm1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"82a0-EXa8c+D7wU8msVOhNiGguWgxlKM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 33440,
    "path": "../public/assets/ContentDetail-DtcNUNm1.js"
  },
  "/assets/DesignReviewerPicker-2MSSpCYy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94a-ypH634TdbL59zowO66bJBDIxuOc"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 2378,
    "path": "../public/assets/DesignReviewerPicker-2MSSpCYy.js"
  },
  "/assets/DesignWork-D60JB88F.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"160cf-4VIP5nXxxDgmOPMk9J+rx1m2zxw"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 90319,
    "path": "../public/assets/DesignWork-D60JB88F.js"
  },
  "/assets/FbLeadsSettings-CxQxeEZP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7662-KfE9ahtBAh14WrXZe+MfFd8mTLk"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 30306,
    "path": "../public/assets/FbLeadsSettings-CxQxeEZP.js"
  },
  "/assets/FinanceRequests-BIJXDud2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"114f3-ae9QT8ZCVyNUPm23g7Vl3nFnGDM"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 70899,
    "path": "../public/assets/FinanceRequests-BIJXDud2.js"
  },
  "/assets/FunctionSettings-C8_UyTxL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1370-MEg6H5EylDQZQajQyAIFpWwb2eU"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 4976,
    "path": "../public/assets/FunctionSettings-C8_UyTxL.js"
  },
  "/assets/JobTimes-DB8iSYm4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ead-vxFVBe/06aogkDKT2NuRxKIz9ts"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 11949,
    "path": "../public/assets/JobTimes-DB8iSYm4.js"
  },
  "/assets/K3CommonWorkspace-C5bMSSX2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"18ed9-IzagvEgvXJyE83TN8PNlRNk6j7k"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 102105,
    "path": "../public/assets/K3CommonWorkspace-C5bMSSX2.js"
  },
  "/assets/LeaveReport-CVPgM9gt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"453d-Px2ba/iZVXpZbyGFIm/5m6NECU0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 17725,
    "path": "../public/assets/LeaveReport-CVPgM9gt.js"
  },
  "/assets/LeaveSettings-BudE3auQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b1f-ZuA6BqCriM9flT/0ATO6Auk0aX0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 31519,
    "path": "../public/assets/LeaveSettings-BudE3auQ.js"
  },
  "/assets/Line-Cbwkw1yr.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ab1-viWINW2leOPBqfjPchuWflnFcq4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 10929,
    "path": "../public/assets/Line-Cbwkw1yr.js"
  },
  "/assets/LineChart-aUZVXTbp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"106-enAczoDx5T7JoWx1ha6yrtYVx3s"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 262,
    "path": "../public/assets/LineChart-aUZVXTbp.js"
  },
  "/assets/ManualEntry-D41j3bZD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26f0-z+HDUdcn7ro7Q+9F1zni8WbrMoQ"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 9968,
    "path": "../public/assets/ManualEntry-D41j3bZD.js"
  },
  "/assets/OqCommon-BwPoVEj2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1f1c-g38zC7T0QhtBTVrLnJtBTGLm68s"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 7964,
    "path": "../public/assets/OqCommon-BwPoVEj2.js"
  },
  "/assets/OrgChart-md0vZZQn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3c2b-PJCLCeb57lQ0+KNZVr+pLiRlSUo"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 15403,
    "path": "../public/assets/OrgChart-md0vZZQn.js"
  },
  "/assets/OrgUnitDrawer-3oYRoTYb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"33e1-ww0AIlbmMPP68T+qxVUbp+6/wi0"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 13281,
    "path": "../public/assets/OrgUnitDrawer-3oYRoTYb.js"
  },
  "/assets/OrganizationAppointment-BQIxS-OR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"176a-RfCle/C9zrozYvPNTtnSiOMU+aY"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 5994,
    "path": "../public/assets/OrganizationAppointment-BQIxS-OR.js"
  },
  "/assets/OrganizationChange-bKSApiBD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8fc-RuQIsKQ9l6BV0DoIl627lp04l3o"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 2300,
    "path": "../public/assets/OrganizationChange-bKSApiBD.js"
  },
  "/assets/PermissionCleanup-CiqPI2TR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2bf0-fPLZ393qy/tWVLECmuvsj2Rwp1o"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 11248,
    "path": "../public/assets/PermissionCleanup-CiqPI2TR.js"
  },
  "/assets/PermissionGate-BQfuqdqJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"410-3Qvxdmx/g3q+C9OjqkgyxB/u24w"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1040,
    "path": "../public/assets/PermissionGate-BQfuqdqJ.js"
  },
  "/assets/PersonalPerformance-D5vBoCOP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"354e-VuzMVlDQw3pfYWa0RPb5vG6fDYQ"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 13646,
    "path": "../public/assets/PersonalPerformance-D5vBoCOP.js"
  },
  "/assets/RewardPopup-BJXzxFeK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b11-Pitpf4He/9Pdb/ROgQIpEWc3kNM"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 2833,
    "path": "../public/assets/RewardPopup-BJXzxFeK.js"
  },
  "/assets/RoleCatalog-Bctp_ECg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4c92-Wlx8w6OJpzeRkDvqfh7QEzT+1V0"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 19602,
    "path": "../public/assets/RoleCatalog-Bctp_ECg.js"
  },
  "/assets/PieChart-CY4O67iO.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"657b-DJXSsLzScYrpN+ZSl3xEBgEZPa4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 25979,
    "path": "../public/assets/PieChart-CY4O67iO.js"
  },
  "/assets/SaoPages-CZ7XGFc1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5cd5-qg5R5SJrRFsl/CLiR2BYxY4pDXs"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 23765,
    "path": "../public/assets/SaoPages-CZ7XGFc1.js"
  },
  "/assets/SignalsUi-DFnS5QIp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1462a-KMXJnFwC932SkyzFF7TgZpZwLDg"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 83498,
    "path": "../public/assets/SignalsUi-DFnS5QIp.js"
  },
  "/assets/SocialPostDetail-D2-gzEKc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2e90-ZQEQ2vKR2SZXT/sT2/A8riv9/QQ"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 11920,
    "path": "../public/assets/SocialPostDetail-D2-gzEKc.js"
  },
  "/assets/SpecialtyStaffPicker-BLpCzaON.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"73f-/CsHcInWDHZ1Xnpja1HTj5yhXl4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1855,
    "path": "../public/assets/SpecialtyStaffPicker-BLpCzaON.js"
  },
  "/assets/StaffPermissionEditor-CbhMQC5V.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6c55-Hh+0OV7mN+PXypCAd9Eac0XRuro"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 27733,
    "path": "../public/assets/StaffPermissionEditor-CbhMQC5V.js"
  },
  "/assets/StatusBadge-D-bab6ur.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1832-FnT6ISWJL7muMiaKyjk4SgpUMbQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 6194,
    "path": "../public/assets/StatusBadge-D-bab6ur.js"
  },
  "/assets/TitleRoleDefaults-CVcJbVA3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1abc-4N0Q2x1tySMgARvI0aGyn15aPMQ"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 6844,
    "path": "../public/assets/TitleRoleDefaults-CVcJbVA3.js"
  },
  "/assets/ZaloInteractionReminder-CNvFnG6K.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141a-8zNhYorYWX//zyQepNwAj9tGYi0"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 5146,
    "path": "../public/assets/ZaloInteractionReminder-CNvFnG6K.js"
  },
  "/assets/ai-knowledge-CO35hVdz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4185-eBNm2qI6wmS3id68aX2WhiQD7/I"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 16773,
    "path": "../public/assets/ai-knowledge-CO35hVdz.js"
  },
  "/assets/alert-dialog-B3NmBBwF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123f-Y0Qx0zGwmvNFk4NkXgv7wYUS+Ac"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 4671,
    "path": "../public/assets/alert-dialog-B3NmBBwF.js"
  },
  "/assets/api-9TvK9NzG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"178-L7Vz+ee0MP6zsf13qy2ld0lbkn4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 376,
    "path": "../public/assets/api-9TvK9NzG.js"
  },
  "/assets/api-1Vhldguf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"449-1Kmm038lFt6fTpFLXLA2DVwTOPw"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1097,
    "path": "../public/assets/api-1Vhldguf.js"
  },
  "/assets/api-A2dH51o0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cbb-avhtsig3dPw0HtIHHHpQqHPnrZM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 3259,
    "path": "../public/assets/api-A2dH51o0.js"
  },
  "/assets/api-BPziWeWu.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"945-SoUfXoCQQOrn4+47WX0lNxaEkyk"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 2373,
    "path": "../public/assets/api-BPziWeWu.js"
  },
  "/assets/approvals-C05fz269.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aa2-WkDw9iBWAUcKes8iD+KQ8u4+8Hc"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 10914,
    "path": "../public/assets/approvals-C05fz269.js"
  },
  "/assets/archive-AvMcsBbe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fe-15T1hFQzS2CWHOpcpVlWf9nXn00"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 254,
    "path": "../public/assets/archive-AvMcsBbe.js"
  },
  "/assets/arrow-right-CAKfxAEn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a6-cWMbLEU8iJekDvzukdQ+1AA/TgU"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 166,
    "path": "../public/assets/arrow-right-CAKfxAEn.js"
  },
  "/assets/area-C9m7P8Y4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"21f-N1uoea9H/+DPkUbtihESFuwj6yY"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 543,
    "path": "../public/assets/area-C9m7P8Y4.js"
  },
  "/assets/arrow-right-left-GnkMW1tK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f9-2XdC32yE19gYJWXHXNg/NtLyQLw"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 249,
    "path": "../public/assets/arrow-right-left-GnkMW1tK.js"
  },
  "/assets/assistant.functions-CYYUZXo9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"496-u4ZRxWmUzG/TKySeaY6c6ZYAPs0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1174,
    "path": "../public/assets/assistant.functions-CYYUZXo9.js"
  },
  "/assets/attendance--Fm6yLi3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50ce-CCnZ2q0FwRgxaLV0YYDVUL0CkrE"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 20686,
    "path": "../public/assets/attendance--Fm6yLi3.js"
  },
  "/assets/biz.3k-D34D8rR3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"391-OHBav47zpWvZFeFxINg7Kfxnxlk"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 913,
    "path": "../public/assets/biz.3k-D34D8rR3.js"
  },
  "/assets/biz.3k-area-DUZoYHXQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4df-AlqHPXqVZlRdYOxgolSVikCrGuM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1247,
    "path": "../public/assets/biz.3k-area-DUZoYHXQ.js"
  },
  "/assets/biz.approvals-RzAVtVzS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5be6-zObWDOvkokxrIKBff2iR7ud8ttw"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 23526,
    "path": "../public/assets/biz.approvals-RzAVtVzS.js"
  },
  "/assets/biz.goals-BpQx5Z00.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91e3-nFzF6TFcu2iJ7m86kRwwrwNtFt4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 37347,
    "path": "../public/assets/biz.goals-BpQx5Z00.js"
  },
  "/assets/biz.crm-C3jMlyBU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4cf6e-4sr6OBR6CKzikU/IjlfC2VvgNcY"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 315246,
    "path": "../public/assets/biz.crm-C3jMlyBU.js"
  },
  "/assets/biz.index-ChXYN1gg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e70e-gU9Z/UUSU6QOwq7Wzx90waipyG8"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 59150,
    "path": "../public/assets/biz.index-ChXYN1gg.js"
  },
  "/assets/biz.plans-CCGpQu9P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6d7-wfr+/rdjhAa0sg+tBFmJMI3nYFE"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1751,
    "path": "../public/assets/biz.plans-CCGpQu9P.js"
  },
  "/assets/biz.products-0CsZVPXF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"25f-4zc0Nsnh9a+Ai0jztdF+x3M+KUU"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 607,
    "path": "../public/assets/biz.products-0CsZVPXF.js"
  },
  "/assets/biz.reports-ClnEXpqQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4459-FBUAaZizS0O43QzFBvlXnYFkXk8"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 17497,
    "path": "../public/assets/biz.reports-ClnEXpqQ.js"
  },
  "/assets/biz.sale-work-CYrR5R7h.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30a8-gNFwgT6OvKolL5M5VzXE4w+bhHk"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 12456,
    "path": "../public/assets/biz.sale-work-CYrR5R7h.js"
  },
  "/assets/book-open-CWqXiVai.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"118-B3eguWmGF9H3rQPznhG4GiZ4Mzc"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 280,
    "path": "../public/assets/book-open-CWqXiVai.js"
  },
  "/assets/biz.settings-sytYZQsD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7c01-yF8Tg/ToIBWJ9w46Yg+AEpJmO7Q"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 31745,
    "path": "../public/assets/biz.settings-sytYZQsD.js"
  },
  "/assets/brands._id-qlZx_Mef.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"af-bqQ4TCHNvrFqKTyMi1j8rWNfqb8"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 175,
    "path": "../public/assets/brands._id-qlZx_Mef.js"
  },
  "/assets/brands._id-B2BFhB5e.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5d27-IneOKcjIJ9is1Z+qUvKJUK46yXg"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 23847,
    "path": "../public/assets/brands._id-B2BFhB5e.js"
  },
  "/assets/calendar-clock-BicI5BLR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"17b-VleAaTT9YwaGz3zXRxO0eu1XK3Q"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 379,
    "path": "../public/assets/calendar-clock-BicI5BLR.js"
  },
  "/assets/brands.index-Di8gb8Mv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cdd-v8oYwEt3Ku4KRNZQ8ChQ8EYV59I"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 7389,
    "path": "../public/assets/brands.index-Di8gb8Mv.js"
  },
  "/assets/chart-Ctr6FNtL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115d-qamSMYSCek/KM9QEDkT3VKpx3o8"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 4445,
    "path": "../public/assets/chart-Ctr6FNtL.js"
  },
  "/assets/chevron-left-COJTWSGp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"83-ycQ6KRv7Ij2sXMHeKU8h7yQu/v0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 131,
    "path": "../public/assets/chevron-left-COJTWSGp.js"
  },
  "/assets/chevron-up-CwnF7fZO.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"81-WPkmjGRiN1fqg+sMV1WLQIj4OQ4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 129,
    "path": "../public/assets/chevron-up-CwnF7fZO.js"
  },
  "/assets/chinh-sach-bao-mat-DhZvY6jb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11cd-/4seusHg/1J87dh2g8t7ES8ggIg"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 4557,
    "path": "../public/assets/chinh-sach-bao-mat-DhZvY6jb.js"
  },
  "/assets/circle-alert-DqqXyiBI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fb-aZfCGuTDk9cEg+qpOGtJ0zArTDA"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 251,
    "path": "../public/assets/circle-alert-DqqXyiBI.js"
  },
  "/assets/circle-check-CTN09PIH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b3-+ZpZbnNFF5nPJfxdcR4k4y0+PfQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 179,
    "path": "../public/assets/circle-check-CTN09PIH.js"
  },
  "/assets/clock-3-BtZJJSy_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-viYtIk3mZCUNDeNG+YEInpF1/4U"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 170,
    "path": "../public/assets/clock-3-BtZJJSy_.js"
  },
  "/assets/clock-CChcDGzp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-RJFnSXAGRWFX6aZhkWHEoKpmUHQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 170,
    "path": "../public/assets/clock-CChcDGzp.js"
  },
  "/assets/command-DaX8AAOv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3756-2w++6zGo8NAWlulchqfflyZZfTA"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 14166,
    "path": "../public/assets/command-DaX8AAOv.js"
  },
  "/assets/community-Cvo5Xhac.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b4f-fpXzxCx0Q56cqEJs6eEYJ0hNdhg"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 2895,
    "path": "../public/assets/community-Cvo5Xhac.js"
  },
  "/assets/database-DPely7Od.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f4-4at/Ungnz2glClbtdStY3wvUnLI"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 244,
    "path": "../public/assets/database-DPely7Od.js"
  },
  "/assets/copy-CbQQWJSa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ed-QYjmrnNuMB1B01mn/MqQgEwzyhA"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 237,
    "path": "../public/assets/copy-CbQQWJSa.js"
  },
  "/assets/deadline-DO2_x4NT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a58-EGEiEYqmVQoYw21y9K+o1B5znZE"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 2648,
    "path": "../public/assets/deadline-DO2_x4NT.js"
  },
  "/assets/design-CSyAtAzQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b10-jJd9J8Cw5EpXBSJVkOFNLg+GvR4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 2832,
    "path": "../public/assets/design-CSyAtAzQ.js"
  },
  "/assets/deep-link-Cip1Q8Ki.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"14b-KMM6nhWPx5ijG/CVyRki4IgX0f0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 331,
    "path": "../public/assets/deep-link-Cip1Q8Ki.js"
  },
  "/assets/design.marketing-BTR8QFqs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"47a-rRVvxDe26BK01WaR6SwLw6yffzE"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1146,
    "path": "../public/assets/design.marketing-BTR8QFqs.js"
  },
  "/assets/design.photo-7SumNCNg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"46f-gegLppQ6XwCLr+MgkzC32hkK1YU"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1135,
    "path": "../public/assets/design.photo-7SumNCNg.js"
  },
  "/assets/design.reports-C_H4RUBA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"470-gbqt/p1S7vkSqVhHWEMkPWn3J9o"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1136,
    "path": "../public/assets/design.reports-C_H4RUBA.js"
  },
  "/assets/design.mockups-B4pv0mjb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"476-rVghCLAMUl07CPHsQzdLIe4Q83Y"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1142,
    "path": "../public/assets/design.mockups-B4pv0mjb.js"
  },
  "/assets/distribution.3k-DRL0NWub.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4f5-OGiTt7PVeT99lg/TIFnvWdphl7A"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1269,
    "path": "../public/assets/distribution.3k-DRL0NWub.js"
  },
  "/assets/distribution.plans-KBqSHT7J.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31e-qsnMC0WCbxelDadE10BSufJ9xXI"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 798,
    "path": "../public/assets/distribution.plans-KBqSHT7J.js"
  },
  "/assets/documentQueries-C3WCN-jE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d63-/yI7Snvx2WV1is2jAFSQ89N/s6A"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 3427,
    "path": "../public/assets/documentQueries-C3WCN-jE.js"
  },
  "/assets/documents-D653ogvf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13de-ia/BJDVfDp7tfeGsG5GUTbtOhrI"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 5086,
    "path": "../public/assets/documents-D653ogvf.js"
  },
  "/assets/download-BXJJBzVD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e9-OeazmFtnJD/cDNaBFD8i72m3OTo"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 233,
    "path": "../public/assets/download-BXJJBzVD.js"
  },
  "/assets/ellipsis-BWJUMcOd.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e3-kUloofK3zmRZBrITu5j+ir1Tgec"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 227,
    "path": "../public/assets/ellipsis-BWJUMcOd.js"
  },
  "/assets/external-link-Ddx_CIcL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fc-pZCLqPXOuFyPitQE12s+D970l/o"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 252,
    "path": "../public/assets/external-link-Ddx_CIcL.js"
  },
  "/assets/file-check-corner-C0nX2pnv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13c-4mRVQQ9J25DV9HPfNl360t/YN9k"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 316,
    "path": "../public/assets/file-check-corner-C0nX2pnv.js"
  },
  "/assets/file-plus-corner-Dl_B5EhR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"15e-zN/0l9QoHg1WgOXb6VCYQlBYMKw"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 350,
    "path": "../public/assets/file-plus-corner-Dl_B5EhR.js"
  },
  "/assets/finance.advance-B7SIU7Eo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-UmcDrTl/+UZdZ+Y/8BMlKat7Ykg"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 458,
    "path": "../public/assets/finance.advance-B7SIU7Eo.js"
  },
  "/assets/finance.incoming._id-BU_ofSx_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"348c-B2PF0VYCBdLc5xuapk3djaUDOMY"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 13452,
    "path": "../public/assets/finance.incoming._id-BU_ofSx_.js"
  },
  "/assets/finance.incoming.index-CM_9E9t6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"827c-YBkdZo5NmoFzH1S1luQQj/sjDC8"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 33404,
    "path": "../public/assets/finance.incoming.index-CM_9E9t6.js"
  },
  "/assets/finance.payment-CsU_4vSE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-f933Rnz5bdaZc2WDq3b7PV8X7iw"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 458,
    "path": "../public/assets/finance.payment-CsU_4vSE.js"
  },
  "/assets/finance.salary-B4YXyrQI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d1-EHy1jmzZv2ACNmBbZQGgwDv/uQk"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 465,
    "path": "../public/assets/finance.salary-B4YXyrQI.js"
  },
  "/assets/goals-Cxc9Pzof.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76e-B9chPDXvfYrfY8R97k++oIqmGvY"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1902,
    "path": "../public/assets/goals-Cxc9Pzof.js"
  },
  "/assets/history-BhcStuNs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ee-rDBZLPIRXik2Yh04I/fO2J+ibA8"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 238,
    "path": "../public/assets/history-BhcStuNs.js"
  },
  "/assets/hooks-CmU560Fl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"135-8LSRMhJchGDdhS04zWZ33tQRPng"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 309,
    "path": "../public/assets/hooks-CmU560Fl.js"
  },
  "/assets/image-BuMiVJqO.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10e-4d3UX0tZOhuY43zTRcTK+IA+OPY"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 270,
    "path": "../public/assets/image-BuMiVJqO.js"
  },
  "/assets/image-plus-CYJJ3IcS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"16c-msfo3LKmd44AS5RifQlzxqIlYRQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 364,
    "path": "../public/assets/image-plus-CYJJ3IcS.js"
  },
  "/assets/inbox-BEF56omS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11f-hQPe8ZHGbeVZhVK3ktS0FcAH9RM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 287,
    "path": "../public/assets/inbox-BEF56omS.js"
  },
  "/assets/inbox-Co8V9ivw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6058-E0GDiAI5zS7/Tfbo+Tm9HQEYOY0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 24664,
    "path": "../public/assets/inbox-Co8V9ivw.js"
  },
  "/assets/index-BH415uvv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"87d-Qm4aHVBjfX0FgK7EU1GMHgCnbrI"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 2173,
    "path": "../public/assets/index-BH415uvv.js"
  },
  "/assets/index-D8isGjIh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"37da-9PwJXm30ruRtVi8LK3DD4P4vTck"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 14298,
    "path": "../public/assets/index-D8isGjIh.js"
  },
  "/assets/info-Cv93Ys-4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cd-Wdv0vK5OpTO1H0pXi1yMxN2Rz5I"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 205,
    "path": "../public/assets/info-Cv93Ys-4.js"
  },
  "/assets/k3-center-D3esSxVx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ec-RnNaIY7D9EdlxBp0lSa4AkoIgLA"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1260,
    "path": "../public/assets/k3-center-D3esSxVx.js"
  },
  "/assets/k3_.unit._unit-EeZEuWEW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"508-cdDNa4eMgsvSAb/rjJKh0ZhdS9c"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1288,
    "path": "../public/assets/k3_.unit._unit-EeZEuWEW.js"
  },
  "/assets/key-round-gtMeUXrs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"164-2xcJESPcgzHyc1E29JznkI99h58"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 356,
    "path": "../public/assets/key-round-gtMeUXrs.js"
  },
  "/assets/leave-BDB4ltfs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8356-KopkqygAzdVrc0Q043fXrwyjSOQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 33622,
    "path": "../public/assets/leave-BDB4ltfs.js"
  },
  "/assets/link-2-CLAYVLEw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-j8pCSTtDX3+N73HO+yMcCsQjw5Q"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 243,
    "path": "../public/assets/link-2-CLAYVLEw.js"
  },
  "/assets/loader-circle-hiAJEgja.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91-V7C3YVA3ak+RhkykPXoX49eQPas"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 145,
    "path": "../public/assets/loader-circle-hiAJEgja.js"
  },
  "/assets/link-CRPu00XF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"101-dM5KUUKDys4B+6ZAF5mnIDcwgBw"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 257,
    "path": "../public/assets/link-CRPu00XF.js"
  },
  "/assets/local._id-EA1h9tAW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aee-xjuEeWaZrBwAk5h9JuDL5lP580o"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 10990,
    "path": "../public/assets/local._id-EA1h9tAW.js"
  },
  "/assets/local.index-D0EvcvqG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"18cb-VNqB6Fki75sXypAARiAFBpyo2kA"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 6347,
    "path": "../public/assets/local.index-D0EvcvqG.js"
  },
  "/assets/lock-OEvIs-ZC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cf-QmaUKVKREfKBbFt5Sb6wgaCB09c"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 207,
    "path": "../public/assets/lock-OEvIs-ZC.js"
  },
  "/assets/lock-keyhole-Bf-zzrd8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"100-0Cl1nrBqSdK+lZGPFp7ZmcxDizQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 256,
    "path": "../public/assets/lock-keyhole-Bf-zzrd8.js"
  },
  "/assets/logic-BLCQAtHU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2846-w2UngTYmjktefRUX9phWsC+7irA"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 10310,
    "path": "../public/assets/logic-BLCQAtHU.js"
  },
  "/assets/logic-CRLOGxw8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c01-xyhvppXbcjB9+GVWIlhiYWJhSSM"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 3073,
    "path": "../public/assets/logic-CRLOGxw8.js"
  },
  "/assets/logic-CilcWl79.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cc0-Z392LD76yi1HN51CRk3brIFK6ig"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 3264,
    "path": "../public/assets/logic-CilcWl79.js"
  },
  "/assets/login-DjUXXxo2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cf4-kQR20k+aS6pPlwzyxibytsEFiPk"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 7412,
    "path": "../public/assets/login-DjUXXxo2.js"
  },
  "/assets/logic-tc_KGbah.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3718-XAWgQJj+fqpRO6Z7XwDkWKqvWZ0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 14104,
    "path": "../public/assets/logic-tc_KGbah.js"
  },
  "/assets/marketing.3k-DsDIP12f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50b-cvrVi45QJ/RHTdNsCkpX2cPO61Y"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1291,
    "path": "../public/assets/marketing.3k-DsDIP12f.js"
  },
  "/assets/marketing.plans-uDAWykR_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31c-/83r1oZyydmibSoaX9Gm4BD0Vro"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 796,
    "path": "../public/assets/marketing.plans-uDAWykR_.js"
  },
  "/assets/message-circle-MtZJlJY9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52b-6xryMBSEypxMiKGVv6TbOHmjZLQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1323,
    "path": "../public/assets/message-circle-MtZJlJY9.js"
  },
  "/assets/marketingSpecialties-CmE9xKNy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26d-bmVKtFj66ymSKxjYGqXjW9ZpD+M"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 621,
    "path": "../public/assets/marketingSpecialties-CmE9xKNy.js"
  },
  "/assets/minus-Bo-UuWyq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76-4UYzMtlbN5CcbF2//vh0A5p4XFg"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 118,
    "path": "../public/assets/minus-Bo-UuWyq.js"
  },
  "/assets/index-D351A9FA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fa03c-utZCWLxDnp6It3uTiNdMGbjQPX4"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1024060,
    "path": "../public/assets/index-D351A9FA.js"
  },
  "/assets/model-DITT3R7P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"810-c/9bX6G0ogpaCeCOb6Ehqa9jRMU"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 2064,
    "path": "../public/assets/model-DITT3R7P.js"
  },
  "/assets/network-AHLNee5P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"181-5kHsnHF+O0+mn2pgMtz+Jcb2+XI"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 385,
    "path": "../public/assets/network-AHLNee5P.js"
  },
  "/assets/okrs-Dlsv0_0m.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1e3-gkb0EpdBHK5OeFyQeGmrw7OdqjE"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 483,
    "path": "../public/assets/okrs-Dlsv0_0m.js"
  },
  "/assets/okr-DeA7rZ9T.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d7d9-7Kn0oIfD8ESxcr/F3d+uv7fOd5w"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 55257,
    "path": "../public/assets/okr-DeA7rZ9T.js"
  },
  "/assets/operations_.3k-CCR3V0DA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fb-01JTn1eH8wFXMEYU7u0yP/5PeRU"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1275,
    "path": "../public/assets/operations_.3k-CCR3V0DA.js"
  },
  "/assets/operations_.3k-hr-BQwkzyoa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"509-DGi5en9T9o7yGAutLi1umJNCbVk"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1289,
    "path": "../public/assets/operations_.3k-hr-BQwkzyoa.js"
  },
  "/assets/operations_.3k-accounting-CjzBzNeW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fa-SR4CKMpYC6BOqPH/XBV5jIN/WZM"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1274,
    "path": "../public/assets/operations_.3k-accounting-CjzBzNeW.js"
  },
  "/assets/order-quotes._id-DW3UNaAc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6eed-4Gz0SaLLXppfcOx9EF2Ay/S/gw8"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 28397,
    "path": "../public/assets/order-quotes._id-DW3UNaAc.js"
  },
  "/assets/order-quotes.index-CzC7eObP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4a51-d4GfbwkWiIsiwMw5O/lZwPEClcI"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 19025,
    "path": "../public/assets/order-quotes.index-CzC7eObP.js"
  },
  "/assets/order-quotes.new-BK1MNdm1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"63b0-R0FSp7EX7rkQnc5ibRB7lUEkKJU"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 25520,
    "path": "../public/assets/order-quotes.new-BK1MNdm1.js"
  },
  "/assets/order-quotes.report-PSqsO719.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8dfb-rV0Jf7w67bQIu2hGOfy10H6zEnU"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 36347,
    "path": "../public/assets/order-quotes.report-PSqsO719.js"
  },
  "/assets/order-tracking._id-Do976Lj7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"75fa-iOphhJeUSj4kqWkfySMghARqdwI"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 30202,
    "path": "../public/assets/order-tracking._id-Do976Lj7.js"
  },
  "/assets/order-tracking.index-BvRte6y6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"531d-0fZzcqA6H6aUv8Y62TBPaEdI4Bs"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 21277,
    "path": "../public/assets/order-tracking.index-BvRte6y6.js"
  },
  "/assets/organization-B1zv3K_V.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"662-mXn/h6NM5wAp7RSWP4t7isqsRgY"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1634,
    "path": "../public/assets/organization-B1zv3K_V.js"
  },
  "/assets/organization-CU0poZ00.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a642-ZrgonNUPSck1AbC7C0T652lbcjA"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 42562,
    "path": "../public/assets/organization-CU0poZ00.js"
  },
  "/assets/paperclip-DhtqpuQJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ea-nQ90kDRKfEXF59cDFH0mgz/mBEA"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 234,
    "path": "../public/assets/paperclip-DhtqpuQJ.js"
  },
  "/assets/orders-lCWCUlGa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ce-g4bm5XreVP2yMJYA9lAb5217MqQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 1230,
    "path": "../public/assets/orders-lCWCUlGa.js"
  },
  "/assets/pencil-line-DjmUNMUJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13f-X3M5q/jznUIgT1+rI495EV7snEQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 319,
    "path": "../public/assets/pencil-line-DjmUNMUJ.js"
  },
  "/assets/pencil-qpph4Bdh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115-1dKbc51vH3q2ijInkdhu9eBWSNg"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 277,
    "path": "../public/assets/pencil-qpph4Bdh.js"
  },
  "/assets/pending--G3AdtOH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94e-qQ0gRAI7cW/F5bIG2M/nz9zOJBg"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 2382,
    "path": "../public/assets/pending--G3AdtOH.js"
  },
  "/assets/percent-LjudDMur.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-V9dtLYVXlIqgLbyHyrPRviVCqwg"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 243,
    "path": "../public/assets/percent-LjudDMur.js"
  },
  "/assets/phone-BpuMSLMg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"143-FNC+2ZAWK7TsSwz8yya3Whhx09g"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 323,
    "path": "../public/assets/phone-BpuMSLMg.js"
  },
  "/assets/play-D66mfA7d.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"bf-k2sNZEMoqxHlRXqURK1IgyPdDxo"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 191,
    "path": "../public/assets/play-D66mfA7d.js"
  },
  "/assets/plus-CkH9IHzW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9a-+Czgr9lbJeGwPT1+XSnGp9tfn+E"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 154,
    "path": "../public/assets/plus-CkH9IHzW.js"
  },
  "/assets/procurement_.suppliers-DnZYpjFv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8536-5TslQ9Vms1M78Pmv6rZ565dguvg"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 34102,
    "path": "../public/assets/procurement_.suppliers-DnZYpjFv.js"
  },
  "/assets/queries-AVCPJ8bc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a03-t1Y1LXz0qHssq77NsLTQEtB6wR8"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 2563,
    "path": "../public/assets/queries-AVCPJ8bc.js"
  },
  "/assets/profile-sm29j1rB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2a46-9MXll/RMoqxHPw6l2AAj0DVPovc"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 10822,
    "path": "../public/assets/profile-sm29j1rB.js"
  },
  "/assets/refresh-cw-Ch-xdshN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"142-x1DtpEDRGJVsJ2A77EbEPuMDpUQ"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 322,
    "path": "../public/assets/refresh-cw-Ch-xdshN.js"
  },
  "/assets/register-Da9PZHxd.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11a2-SFGdj/DKiiGioG2JfR3d/VTcGdI"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 4514,
    "path": "../public/assets/register-Da9PZHxd.js"
  },
  "/assets/reset-password-CMWQGNOv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f95-SPmAys8LZG8rPmB0a4/5QkdqQC4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 3989,
    "path": "../public/assets/reset-password-CMWQGNOv.js"
  },
  "/assets/rollingQueries-Cngs5V5Y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9ec-YIJc61Zq+UvBl5k7aobYvH2/GcA"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 2540,
    "path": "../public/assets/rollingQueries-Cngs5V5Y.js"
  },
  "/assets/rotate-ccw-Bz0BPN8m.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c9-aXJ4c+psVTFrsltm6oVc/2JgMhM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 201,
    "path": "../public/assets/rotate-ccw-Bz0BPN8m.js"
  },
  "/assets/rotate-cw-DrNj58D2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca-O7b2VG3wq71pcaTiDMGHtSkWSpY"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 202,
    "path": "../public/assets/rotate-cw-DrNj58D2.js"
  },
  "/assets/sao.admin-SbcG55l_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b9-RfjxraznMWCzituD2mgQNrKPI+0"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 441,
    "path": "../public/assets/sao.admin-SbcG55l_.js"
  },
  "/assets/sao.earn-DhsnhD1P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-3u4XUT1yBgD1Mmb8B10VZ8c0e3A"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 440,
    "path": "../public/assets/sao.earn-DhsnhD1P.js"
  },
  "/assets/sao.index-CaeRd-3_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ba-Q39TkuoO9FXMT02bhZ2IMZmDx8s"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 442,
    "path": "../public/assets/sao.index-CaeRd-3_.js"
  },
  "/assets/sao.leaderboard-DwVOV-L9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1afc-r/Uh9dNL6sAYVFiOn5GW3w0dBsY"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 6908,
    "path": "../public/assets/sao.leaderboard-DwVOV-L9.js"
  },
  "/assets/sao.shop-BR7CHXNz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-fCty0eAXxk4jY5g+2ihQ2LRNmmM"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 440,
    "path": "../public/assets/sao.shop-BR7CHXNz.js"
  },
  "/assets/send-BTOXYkKZ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123-koRAvsAZVdHuMssWQFUN6y3EWE8"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 291,
    "path": "../public/assets/send-BTOXYkKZ.js"
  },
  "/assets/select-BetR7D3S.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"56b7-8eyv+vHmCMO4YAyNJ/NB61JQx/Y"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 22199,
    "path": "../public/assets/select-BetR7D3S.js"
  },
  "/assets/settings-2-BXAe7-3h.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fd-UFg/v3q9+hy2gO/LOs8Iw0G+2hI"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 253,
    "path": "../public/assets/settings-2-BXAe7-3h.js"
  },
  "/assets/settings-BKuH5VPu.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"db09-IXpzbIc3kuigora74BsxcVogB9M"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 56073,
    "path": "../public/assets/settings-BKuH5VPu.js"
  },
  "/assets/shield-alert-D8X5V-Ge.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"162-ORH766VzmrNUhRufqDcslYwEOmY"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 354,
    "path": "../public/assets/shield-alert-D8X5V-Ge.js"
  },
  "/assets/shield-check-C_2gupCQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141-/stTZRIf/cYE/Lu2jMRRhxy8wO4"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 321,
    "path": "../public/assets/shield-check-C_2gupCQ.js"
  },
  "/assets/showroom-CEBEH8PB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"183a-QsAhYipEppcWUOyiqiUCk2h6Np0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 6202,
    "path": "../public/assets/showroom-CEBEH8PB.js"
  },
  "/assets/showroom_.3k-DZpDaJNn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4e2-KEelQmZClsM07nuA6GPC5YoRDkg"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1250,
    "path": "../public/assets/showroom_.3k-DZpDaJNn.js"
  },
  "/assets/showroom_.plans-rMUmqaGn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"312-BBRsfVTLLVhlt75WxjAZmT9TS2A"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 786,
    "path": "../public/assets/showroom_.plans-rMUmqaGn.js"
  },
  "/assets/showroom_.shifts-2aec31jx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b07-iGJb5xXkjevIWV64HpSZu279BMM"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 31495,
    "path": "../public/assets/showroom_.shifts-2aec31jx.js"
  },
  "/assets/showroom_.suppliers-DtqBFgK5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"29-crG9x4dYeQi7xsfEfaRvCOejUcg"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 41,
    "path": "../public/assets/showroom_.suppliers-DtqBFgK5.js"
  },
  "/assets/signal-C6HmcTHh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10d-hU9JZQZ9tdKuXczDJ4s1Fds9V+k"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 269,
    "path": "../public/assets/signal-C6HmcTHh.js"
  },
  "/assets/skeleton-BcmRpdjg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b1-yPRF3PIMtYX7DWlaDyx1TbsIpqo"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 177,
    "path": "../public/assets/skeleton-BcmRpdjg.js"
  },
  "/assets/signals.index-7yPvXG_G.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"359-E8l7G5gc5+ln5ET8QVaCIk2nIVg"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 857,
    "path": "../public/assets/signals.index-7yPvXG_G.js"
  },
  "/assets/signals.report-_kT8fS2p.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"dc8e-iOxf4qIEKvemilIbMOomMS9iA9E"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 56462,
    "path": "../public/assets/signals.report-_kT8fS2p.js"
  },
  "/assets/social._id-BOqGPBcQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52ca-uHAGXnnadz8vVvqLas/MBSC+NLI"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 21194,
    "path": "../public/assets/social._id-BOqGPBcQ.js"
  },
  "/assets/social.index-h7LYAbF9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"24ec-hTeaMSQwefQwtWrYcd0Mqg2FlCw"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 9452,
    "path": "../public/assets/social.index-h7LYAbF9.js"
  },
  "/assets/states-D4afSZ3f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"196c-V9/VQglvB2uYaw/p2c4lTYhUnhY"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 6508,
    "path": "../public/assets/states-D4afSZ3f.js"
  },
  "/assets/styles-CV3pp-lq.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"35668-756TIfLTNmyMEcQZaoYGt8lYdEY"',
    "mtime": "2026-12-18T04:10:22.388Z",
    "size": 218728,
    "path": "../public/assets/styles-CV3pp-lq.css"
  },
  "/assets/table-B4wId2_o.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62c-gOmE8hlxKgR1qWKdIMZPDTXzxQE"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 1580,
    "path": "../public/assets/table-B4wId2_o.js"
  },
  "/assets/table-DLkc049V.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d2-pPMcwaVhQ2VCYdvcLZOiBl4AjK0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 466,
    "path": "../public/assets/table-DLkc049V.js"
  },
  "/assets/tabs-Bvp6kCL3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca1-ChjJJrQFC9u/vL3sLNLD7+o4ZqA"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 3233,
    "path": "../public/assets/tabs-Bvp6kCL3.js"
  },
  "/assets/textarea-CH-TXdl5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c7-xWUKaElRe4g/vI2oNsH8hf1snt8"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 455,
    "path": "../public/assets/textarea-CH-TXdl5.js"
  },
  "/assets/trash-2-BiVHzPSG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"149-Y7BEtFEzEQ2xMJP+i1mQzNcvqbI"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 329,
    "path": "../public/assets/trash-2-BiVHzPSG.js"
  },
  "/assets/timer-s-59cyzk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ef-bwUr4o1uznqKrnPCf2hzYqb508A"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 239,
    "path": "../public/assets/timer-s-59cyzk.js"
  },
  "/assets/trending-up-bk8x-PAi.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b0-hizJ58XBf6b7eRhVyL3W8JJEII8"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 176,
    "path": "../public/assets/trending-up-bk8x-PAi.js"
  },
  "/assets/triangle-alert-D3AZ1O52.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10a-Mau9zyPMESE0PefinNFXdnBzwGw"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 266,
    "path": "../public/assets/triangle-alert-D3AZ1O52.js"
  },
  "/assets/types-D7FysIDo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cefc-cTqwq67EB0tsjXpoTn+q0+xDJ0I"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 52988,
    "path": "../public/assets/types-D7FysIDo.js"
  },
  "/assets/types-DhkhfAIe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"170-myihNqV4A5r7RLorhogqZw5C7ok"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 368,
    "path": "../public/assets/types-DhkhfAIe.js"
  },
  "/assets/undo-2-DMUO3wJa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d1-XoEzR6U8n/r5iUGEKZSyoj2PCD0"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 209,
    "path": "../public/assets/undo-2-DMUO3wJa.js"
  },
  "/assets/useRecordContext-CbXiNgPU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c2-HmOhxCV/79iFCnY1Mx0iUdk80K8"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 450,
    "path": "../public/assets/useRecordContext-CbXiNgPU.js"
  },
  "/assets/user-plus-CBYps23O.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"137-InT60IilDGkcSfnPoRP+ZkS10pE"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 311,
    "path": "../public/assets/user-plus-CBYps23O.js"
  },
  "/assets/user-round-DJ2bQuN1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b7-d8OEF+Im6eGAtRyw5ufuNyfY2Us"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 183,
    "path": "../public/assets/user-round-DJ2bQuN1.js"
  },
  "/assets/videos-ChHik8rF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7e4f-/WV5nRxdI3pk4LO7Gr6krFf2a6o"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 32335,
    "path": "../public/assets/videos-ChHik8rF.js"
  },
  "/assets/web-chat-flYXl1Zw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6289-y6bgBPp2eebgRmF5Z5uxTFz2OXE"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 25225,
    "path": "../public/assets/web-chat-flYXl1Zw.js"
  },
  "/assets/web-chat-D8A3pxOz.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"492f-faJsiAMfrekp8X/DaUU2jH/LXMM"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 18735,
    "path": "../public/assets/web-chat-D8A3pxOz.css"
  },
  "/assets/web-contents-DbLJgLB0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3d2d-ZDoJ1HNJenW1aEJOVII4zi93Hk8"',
    "mtime": "2026-12-18T04:10:22.399Z",
    "size": 15661,
    "path": "../public/assets/web-contents-DbLJgLB0.js"
  },
  "/assets/websites.index-Bt-m2PBM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ec0-mLY8cnXQ5XGvWgebN7MAiUB5tn8"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 11968,
    "path": "../public/assets/websites.index-Bt-m2PBM.js"
  },
  "/assets/websites._id-Df1dBpnc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2372a-vtaUDoWjhL0mKzsKz/tfxL3QGr4"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 145194,
    "path": "../public/assets/websites._id-Df1dBpnc.js"
  },
  "/assets/xlsx-CNerDvZX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"68c87-iYcdqLSg6nl18J6BABJp3meqVNI"',
    "mtime": "2026-12-18T04:10:22.400Z",
    "size": 429191,
    "path": "../public/assets/xlsx-CNerDvZX.js"
  }
};
function readAsset(id) {
  const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
  return promises.readFile(resolve(serverDir, assets[id].path));
}
const publicAssetBases = {};
function isPublicAssetURL(id = "") {
  if (assets[id]) {
    return true;
  }
  for (const base in publicAssetBases) {
    if (id.startsWith(base)) {
      return true;
    }
  }
  return false;
}
function getAsset(id) {
  return assets[id];
}
const METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
const EncodingMap = {
  gzip: ".gz",
  br: ".br",
  zstd: ".zst"
};
const _gYNiep = defineHandler((event) => {
  if (event.req.method && !METHODS.has(event.req.method)) {
    return;
  }
  let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
  let asset;
  const encodingHeader = event.req.headers.get("accept-encoding") || "";
  const encodings = [...encodingHeader.split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
  for (const encoding of encodings) {
    for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
      const _asset = getAsset(_id);
      if (_asset) {
        asset = _asset;
        id = _id;
        break;
      }
    }
  }
  if (!asset) {
    if (isPublicAssetURL(id)) {
      event.res.headers.delete("Cache-Control");
      throw new HTTPError({ status: 404 });
    }
    return;
  }
  if (encodings.length > 1) {
    event.res.headers.append("Vary", "Accept-Encoding");
  }
  const ifNotMatch = event.req.headers.get("if-none-match") === asset.etag;
  if (ifNotMatch) {
    event.res.status = 304;
    event.res.statusText = "Not Modified";
    return "";
  }
  const ifModifiedSinceH = event.req.headers.get("if-modified-since");
  const mtimeDate = new Date(asset.mtime);
  if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
    event.res.status = 304;
    event.res.statusText = "Not Modified";
    return "";
  }
  if (asset.type) {
    event.res.headers.set("Content-Type", asset.type);
  }
  if (asset.etag && !event.res.headers.has("ETag")) {
    event.res.headers.set("ETag", asset.etag);
  }
  if (asset.mtime && !event.res.headers.has("Last-Modified")) {
    event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
  }
  if (asset.encoding && !event.res.headers.has("Content-Encoding")) {
    event.res.headers.set("Content-Encoding", asset.encoding);
  }
  if (asset.size > 0 && !event.res.headers.has("Content-Length")) {
    event.res.headers.set("Content-Length", asset.size.toString());
  }
  return readAsset(id);
});
const findRouteRules = /* @__PURE__ */ (() => {
  const $0 = [{ name: "headers", route: "/assets/**", handler: headers, options: { "cache-control": "public, max-age=31536000, immutable" } }];
  return (m, p) => {
    let r = [];
    if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
    let s = p.split("/"), l = s.length;
    if (l > 1) {
      if (s[1] === "assets") {
        r.unshift({ data: $0, params: { "_": s.slice(2).join("/") } });
      }
    }
    return r;
  };
})();
const _lazy_PdQ8Z9 = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
const findRoute = /* @__PURE__ */ (() => {
  const data = { route: "/**", handler: _lazy_PdQ8Z9 };
  return ((_m, p) => {
    return { data, params: { "_": p.slice(1) } };
  });
})();
const globalMiddleware = [
  toEventHandler(_gYNiep)
].filter(Boolean);
const errorHandler$1 = (error, event) => {
  const res = defaultHandler(error, event);
  return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
  const unhandled = error.unhandled ?? !HTTPError.isError(error);
  const { status = 500, statusText = "" } = unhandled ? {} : error;
  if (status === 404) {
    const url = event.url || new URL(event.req.url);
    const baseURL = "/";
    if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
      return {
        status: 302,
        headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
      };
    }
  }
  const headers2 = new Headers(unhandled ? {} : error.headers);
  headers2.set("content-type", "application/json; charset=utf-8");
  const jsonBody = unhandled ? {
    status,
    unhandled: true
  } : typeof error.toJSON === "function" ? error.toJSON() : {
    status,
    statusText,
    message: error.message
  };
  return {
    status,
    statusText,
    headers: headers2,
    body: {
      error: true,
      ...jsonBody
    }
  };
}
const errorHandlers = [errorHandler$1];
async function errorHandler(error, event) {
  for (const handler of errorHandlers) {
    try {
      const response = await handler(error, event, { defaultHandler });
      if (response) {
        return response;
      }
    } catch (error2) {
      console.error(error2);
    }
  }
}
function createNitroApp() {
  const captureError = (error, errorCtx) => {
    if (errorCtx?.event) {
      const errors = errorCtx.event.req.context?.nitro?.errors;
      if (errors) {
        errors.push({ error, context: errorCtx });
      }
    }
  };
  const h3App = createH3App({
    onError(error, event) {
      return errorHandler(error, event);
    }
  });
  let appHandler = (req) => {
    req.context ||= {};
    req.context.nitro = req.context.nitro || { errors: [] };
    return h3App.fetch(req);
  };
  return {
    fetch: appHandler,
    h3: h3App,
    hooks: void 0,
    captureError
  };
}
function createH3App(config) {
  const h3App = new H3Core(config);
  h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
  h3App["~middleware"].push(...globalMiddleware);
  h3App["~getMiddleware"] = (event, route) => {
    const pathname = event.url.pathname;
    const method = event.req.method;
    const middleware = [];
    const routeRules = getRouteRules(method, pathname);
    event.context.routeRules = routeRules?.routeRules;
    if (routeRules?.routeRuleMiddleware.length) {
      middleware.push(...routeRules.routeRuleMiddleware);
    }
    middleware.push(...h3App["~middleware"]);
    if (route?.data?.middleware?.length) {
      middleware.push(...route.data.middleware);
    }
    return middleware;
  };
  return h3App;
}
const APP_ID = "default";
function useNitroApp() {
  let instance = useNitroApp._instance;
  if (instance) {
    return instance;
  }
  instance = useNitroApp._instance = createNitroApp();
  globalThis.__nitro__ = globalThis.__nitro__ || {};
  globalThis.__nitro__[APP_ID] = instance;
  return instance;
}
function getRouteRules(method, pathname) {
  const m = findRouteRules(method, pathname);
  if (!m?.length) {
    return { routeRuleMiddleware: [] };
  }
  const routeRules = {};
  for (const layer of m) {
    for (const rule of layer.data) {
      const currentRule = routeRules[rule.name];
      if (currentRule) {
        if (rule.options === false) {
          delete routeRules[rule.name];
          continue;
        }
        if (typeof currentRule.options === "object" && typeof rule.options === "object") {
          currentRule.options = {
            ...currentRule.options,
            ...rule.options
          };
        } else {
          currentRule.options = rule.options;
        }
        currentRule.route = rule.route;
        currentRule.params = {
          ...currentRule.params,
          ...layer.params
        };
      } else if (rule.options !== false) {
        routeRules[rule.name] = {
          ...rule,
          params: layer.params
        };
      }
    }
  }
  const middleware = [];
  const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
  for (const rule of orderedRules) {
    if (rule.options === false || !rule.handler) {
      continue;
    }
    middleware.push(rule.handler(rule));
  }
  return {
    routeRules,
    routeRuleMiddleware: middleware
  };
}
function _captureError(error, type) {
  console.error(`[${type}]`, error);
  useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
  process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
  process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
const tracingSrvxPlugins = [];
const _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
const port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
const host = process.env.NITRO_HOST || process.env.HOST;
const cert = process.env.NITRO_SSL_CERT;
const key = process.env.NITRO_SSL_KEY;
const nitroApp = useNitroApp();
serve({
  port,
  hostname: host,
  tls: cert && key ? {
    cert,
    key
  } : void 0,
  fetch: nitroApp.fetch,
  plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
const nodeServer = {};
export {
  nodeServer as default
};
