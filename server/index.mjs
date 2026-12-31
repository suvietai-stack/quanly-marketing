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
    "mtime": "2026-12-31T10:39:58.147Z",
    "size": 32154,
    "path": "../public/favicon.ico"
  },
  "/icon-192.png": {
    "type": "image/png",
    "etag": '"36b4-YWcDOSbaLkUhiVoCrebY+LQ8qVE"',
    "mtime": "2026-12-31T10:39:58.147Z",
    "size": 14004,
    "path": "../public/icon-192.png"
  },
  "/icon-512.png": {
    "type": "image/png",
    "etag": '"d90d-UP4IyUkRtC/OyUZa3DaU9rnV0Cs"',
    "mtime": "2026-12-31T10:39:58.147Z",
    "size": 55565,
    "path": "../public/icon-512.png"
  },
  "/manifest.webmanifest": {
    "type": "application/manifest+json",
    "etag": '"156-YQazqEnYO2sweEgBE5bi4FFdSEc"',
    "mtime": "2026-12-31T10:39:58.147Z",
    "size": 342,
    "path": "../public/manifest.webmanifest"
  },
  "/push-sw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d8-W2lClFmR2t00ZIo7niFiQyWSNJY"',
    "mtime": "2026-12-31T10:39:58.147Z",
    "size": 1240,
    "path": "../public/push-sw.js"
  },
  "/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html": {
    "type": "text/html; charset=utf-8",
    "etag": '"e9-0msWlQLZoGsdVHn5aYRcZwE/oDw"',
    "mtime": "2026-12-31T10:39:58.147Z",
    "size": 233,
    "path": "../public/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html"
  },
  "/downloads/suviet-base-chat.zip": {
    "type": "application/zip",
    "etag": '"6447-MR8R00/QgOzd9R1tnW9YjAMz1cs"',
    "mtime": "2026-12-31T10:39:58.147Z",
    "size": 25671,
    "path": "../public/downloads/suviet-base-chat.zip"
  },
  "/assets/AccountsSettings-DOn0e3_R.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7272-v1+Mcna/ysP+MAgceful2v+ByFQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 29298,
    "path": "../public/assets/AccountsSettings-DOn0e3_R.js"
  },
  "/assets/AppointmentPermissionSummary-DYgMmrcV.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d2b-PSj2zv/5OwDX8nc9Y6fHJcqiRPU"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 3371,
    "path": "../public/assets/AppointmentPermissionSummary-DYgMmrcV.js"
  },
  "/assets/BarChart-DIINfCNs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c3bf-m28TCy/+p4ftbzA2TqWWBq7Iu7I"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 377791,
    "path": "../public/assets/BarChart-DIINfCNs.js"
  },
  "/assets/BizDeadlineEditor-Dp6PR2mK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30aa-rIT+PbUIC2jV0K1x9PrpLVeb3Ww"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 12458,
    "path": "../public/assets/BizDeadlineEditor-Dp6PR2mK.js"
  },
  "/assets/BizDocuments-BLKzk-E6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d020-Qm8OJZ/EDQug4EgiSPR9aVPgPcQ"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 53280,
    "path": "../public/assets/BizDocuments-BLKzk-E6.js"
  },
  "/assets/BizLateRequest-CMZkyJJN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f16-ZTJrFJ4h9DUKSqRqc0XnQxvcMT0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 3862,
    "path": "../public/assets/BizLateRequest-CMZkyJJN.js"
  },
  "/assets/Biz3K-BRurI2_c.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"28317-wj9GZuIvmPTKFgJ/LgLaOj4sis0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 164631,
    "path": "../public/assets/Biz3K-BRurI2_c.js"
  },
  "/assets/CartesianGrid-D0d_paq0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1a66-526kHf1TFlQDtGY8EAI4x5drMm0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 6758,
    "path": "../public/assets/CartesianGrid-D0d_paq0.js"
  },
  "/assets/CenterPlans-BPtqNt8G.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3681-uG2RHWUakEHvw4mkZpaYj6xjjhI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 13953,
    "path": "../public/assets/CenterPlans-BPtqNt8G.js"
  },
  "/assets/ChangePasswordForm-CW-kK0HY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"844-tdke6GJkrdGt83HZ1g75SX6TlQk"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 2116,
    "path": "../public/assets/ChangePasswordForm-CW-kK0HY.js"
  },
  "/assets/ChatPanel-g3oDK6aj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d39-MuqWft1JwNsfHUGS9u1MrgS71Wo"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 19769,
    "path": "../public/assets/ChatPanel-g3oDK6aj.js"
  },
  "/assets/ChipiAssistant-Ddjdt3FU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5fee-i7Qm5eV7tmct4UWS6Ci7kS+18io"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 24558,
    "path": "../public/assets/ChipiAssistant-Ddjdt3FU.js"
  },
  "/assets/Common-BSxvreZa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62f-BVb1kJdUVSJPYR1vVXLO9+m+DiU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1583,
    "path": "../public/assets/Common-BSxvreZa.js"
  },
  "/assets/CommunityFeed-BEVKRYvu.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3fe4-PqDe9jYAA88EoewRQjII+TIkw9g"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 16356,
    "path": "../public/assets/CommunityFeed-BEVKRYvu.js"
  },
  "/assets/ConfirmationDialog-z1q6YvWP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c7-FoYuFsAFbTUofYQfAUO/iAGUjOU"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 1479,
    "path": "../public/assets/ConfirmationDialog-z1q6YvWP.js"
  },
  "/assets/ContentDetail-BIUbFDUE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"82a0-dY0VFBEtJA7hvViFG4cYw7ksZYc"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 33440,
    "path": "../public/assets/ContentDetail-BIUbFDUE.js"
  },
  "/assets/ContentForm-DlbM5dBA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4491-oPSdkbCoYtMaZz6X/hfJHVY36Sc"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 17553,
    "path": "../public/assets/ContentForm-DlbM5dBA.js"
  },
  "/assets/DesignAssigneePicker-43lrPRad.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1027-4y2zvNFcFk0CnSgp9Yt5efGgLQc"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 4135,
    "path": "../public/assets/DesignAssigneePicker-43lrPRad.js"
  },
  "/assets/DesignReviewerPicker-Dq6qR6Wq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94a-2pF53M1/oPhdwSfvBXHxQqVR+n4"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 2378,
    "path": "../public/assets/DesignReviewerPicker-Dq6qR6Wq.js"
  },
  "/assets/FbLeadsSettings-t3pi3vPJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"793c-bOcpyvzrIMBO27VcyOlxe4zRWnQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 31036,
    "path": "../public/assets/FbLeadsSettings-t3pi3vPJ.js"
  },
  "/assets/FinanceRequests-Bf7_I0F9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"114f3-vIM16iqkLEcQ4Z0iq539UeNVMOg"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 70899,
    "path": "../public/assets/FinanceRequests-Bf7_I0F9.js"
  },
  "/assets/DesignWork-CXKE1SCR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"160cf-HJgIswmPTWaAbEck7v2RXIlpze0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 90319,
    "path": "../public/assets/DesignWork-CXKE1SCR.js"
  },
  "/assets/FunctionSettings-DEdsm60N.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1370-ZRmLnw/2PIGO2Elcuko+CHt8wd8"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 4976,
    "path": "../public/assets/FunctionSettings-DEdsm60N.js"
  },
  "/assets/JobTimes-BGiOYdQL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ead-f3bmO6ZHK4k1YsLS4dCAmqWbfvA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 11949,
    "path": "../public/assets/JobTimes-BGiOYdQL.js"
  },
  "/assets/LeaveReport-NMzuj2HI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"453d-QT0YOM9QWRfvRj1kFha5tkRNWMk"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 17725,
    "path": "../public/assets/LeaveReport-NMzuj2HI.js"
  },
  "/assets/K3CommonWorkspace-COoR6SmN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"18ed9-2VOMcWgwtW1/d3UvufYRlsNfyT0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 102105,
    "path": "../public/assets/K3CommonWorkspace-COoR6SmN.js"
  },
  "/assets/Line-Dg8wvfEQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ab1-3vyTWY2pK98gcvqBwqcd7k3bGac"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 10929,
    "path": "../public/assets/Line-Dg8wvfEQ.js"
  },
  "/assets/LeaveSettings-BCZii9NW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b1f-cZPs1zSEGflPqOwE4lJMtdSyQ+o"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 31519,
    "path": "../public/assets/LeaveSettings-BCZii9NW.js"
  },
  "/assets/LineChart-BbT0Fx_x.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"106-+m09vdbsZ2jkYofJu+n81juXuSg"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 262,
    "path": "../public/assets/LineChart-BbT0Fx_x.js"
  },
  "/assets/ManualEntry-DngXLXdX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26f0-cHsEPkTCCS2yP3x6T31shICbNQk"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 9968,
    "path": "../public/assets/ManualEntry-DngXLXdX.js"
  },
  "/assets/OqCommon-UWQ17pFB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1f1c-lkjMyWnBoby6Ud+aVrmdOsRrOBU"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 7964,
    "path": "../public/assets/OqCommon-UWQ17pFB.js"
  },
  "/assets/OrgUnitDrawer-B4DTF9Gi.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"33e1-xBgui7mcSBZgWHxT4k00O7mrR84"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 13281,
    "path": "../public/assets/OrgUnitDrawer-B4DTF9Gi.js"
  },
  "/assets/OrgChart-CS8wmDsR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3c2b-v9S0dDPHT1NELVRwNKj4ltgJBMY"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 15403,
    "path": "../public/assets/OrgChart-CS8wmDsR.js"
  },
  "/assets/OrganizationAppointment--7r7l16u.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"176a-HUoyLb5cei7Gx/19MP0IZK5GQ2g"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 5994,
    "path": "../public/assets/OrganizationAppointment--7r7l16u.js"
  },
  "/assets/OrganizationChange-DHVeUjTu.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8fc-nn11NRQfnS7ZnXn9Sozbb9D5nWA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 2300,
    "path": "../public/assets/OrganizationChange-DHVeUjTu.js"
  },
  "/assets/PermissionCleanup-DcGuNzFS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2bf0-v6hEcP9jgCz+bs2ATCXlBqN27TQ"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 11248,
    "path": "../public/assets/PermissionCleanup-DcGuNzFS.js"
  },
  "/assets/PermissionGate-3VO35_pQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"410-h/7VicPV0xu52q9LxukVFFJaO5c"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1040,
    "path": "../public/assets/PermissionGate-3VO35_pQ.js"
  },
  "/assets/PersonalPerformance-DI792N82.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"354e-D8akhyR+bBW22J0JRU6HM/U72aI"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 13646,
    "path": "../public/assets/PersonalPerformance-DI792N82.js"
  },
  "/assets/PieChart-CBUU-jS6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"657b-NooFHp9riQRNavwwuYCHymvEfqY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 25979,
    "path": "../public/assets/PieChart-CBUU-jS6.js"
  },
  "/assets/RewardPopup-B4V8ISgX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b11-BXFPK4dexp0vYbeHSqGy8+72/cw"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 2833,
    "path": "../public/assets/RewardPopup-B4V8ISgX.js"
  },
  "/assets/RoleCatalog-WI5NmMzO.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4c92-no0ONtkEYMqFOuv4LildlBSp0V4"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 19602,
    "path": "../public/assets/RoleCatalog-WI5NmMzO.js"
  },
  "/assets/SaoPages-DgmdWdEm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5cd5-r8f8glj3HYLd0PzXQxOXCeP7wss"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 23765,
    "path": "../public/assets/SaoPages-DgmdWdEm.js"
  },
  "/assets/SignalsUi-wHr5GGJ7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"151da-HoaMh2hKv/MYbdf/rLzrGBb4TOw"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 86490,
    "path": "../public/assets/SignalsUi-wHr5GGJ7.js"
  },
  "/assets/SocialPostDetail-BV4pMN2z.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2e90-R6pIwojLY3e/ftJ2qxkElaZQCvc"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 11920,
    "path": "../public/assets/SocialPostDetail-BV4pMN2z.js"
  },
  "/assets/SpecialtyStaffPicker-D1aKqIjp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"73f-ZmllE7MuEnNOgyLBB9johTIREmY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1855,
    "path": "../public/assets/SpecialtyStaffPicker-D1aKqIjp.js"
  },
  "/assets/StaffPermissionEditor-DeO7jUXd.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6c55-ebijI6YgqkpNy/m89o6292eIaj4"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 27733,
    "path": "../public/assets/StaffPermissionEditor-DeO7jUXd.js"
  },
  "/assets/StatusBadge-hSVe_XK-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1832-Ai6wzOvJG3klEMGZmaNXFKzngNs"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 6194,
    "path": "../public/assets/StatusBadge-hSVe_XK-.js"
  },
  "/assets/TitleRoleDefaults-DQtqO-W2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1abc-FSast5+F1i5/PJHbhiM4QVcHZYE"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 6844,
    "path": "../public/assets/TitleRoleDefaults-DQtqO-W2.js"
  },
  "/assets/ZaloInteractionReminder-ChhQ763k.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141a-AgvOjn1XtrDf+u10NlqGwlflF58"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 5146,
    "path": "../public/assets/ZaloInteractionReminder-ChhQ763k.js"
  },
  "/assets/ai-knowledge-C5jX5yHH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4185-/f26uTzOKlTMpRe3aqUkLdPJBhQ"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 16773,
    "path": "../public/assets/ai-knowledge-C5jX5yHH.js"
  },
  "/assets/alert-dialog-CDMEgLzJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123f-gY50ILr7H3GJz9yqCpVLjuGKD1c"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 4671,
    "path": "../public/assets/alert-dialog-CDMEgLzJ.js"
  },
  "/assets/api-CmHqBk3Y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"449-DSsrXKiqFLyricIuy/yC9ntJvog"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1097,
    "path": "../public/assets/api-CmHqBk3Y.js"
  },
  "/assets/api-CnkdRMN5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"178-7Ohx2dEKD9PmF0XZ6F4gOgnbQgM"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 376,
    "path": "../public/assets/api-CnkdRMN5.js"
  },
  "/assets/api-D0ZS7pVN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cbb-dlwuDs5kZLt9rz9K9j0ib6QhZPs"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 3259,
    "path": "../public/assets/api-D0ZS7pVN.js"
  },
  "/assets/approvals-BD7thufg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aa2-DZMfTsL+Cv2YSIxJp3uMsr2Y0Jk"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 10914,
    "path": "../public/assets/approvals-BD7thufg.js"
  },
  "/assets/api-Drfi1QtB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"945-DDy+AqGxY11D14snLX+EFuyfQm8"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 2373,
    "path": "../public/assets/api-Drfi1QtB.js"
  },
  "/assets/archive-D09ZoSgW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fe-DorjdJqHi8wajrvXttMzzqy4Jrc"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 254,
    "path": "../public/assets/archive-D09ZoSgW.js"
  },
  "/assets/area-C9m7P8Y4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"21f-N1uoea9H/+DPkUbtihESFuwj6yY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 543,
    "path": "../public/assets/area-C9m7P8Y4.js"
  },
  "/assets/arrow-right-BMCNKOCj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a6-+Ph3/73YwUfuyS1UMg0yt03nNRs"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 166,
    "path": "../public/assets/arrow-right-BMCNKOCj.js"
  },
  "/assets/arrow-right-left-DREJPBLl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f9-z3qfASHzUo2l8Ziw1ToN+TugPzY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 249,
    "path": "../public/assets/arrow-right-left-DREJPBLl.js"
  },
  "/assets/assistant.functions-DaH3PZSc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"496-8+AdHqLo6HEfFHGZUxmWhGMqFz8"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1174,
    "path": "../public/assets/assistant.functions-DaH3PZSc.js"
  },
  "/assets/biz.3k-5IQjICC-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"391-A15Ix6o14LWtXhJ+YywGrhjfVUg"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 913,
    "path": "../public/assets/biz.3k-5IQjICC-.js"
  },
  "/assets/attendance-C-foqI0l.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50ce-GSjC0yO4BA/54+hRo333BJQ4DPE"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 20686,
    "path": "../public/assets/attendance-C-foqI0l.js"
  },
  "/assets/biz.3k-area-DZZh8rhm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4df-5R3mUP2nPVkao8ZFr52EQLVVaeA"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1247,
    "path": "../public/assets/biz.3k-area-DZZh8rhm.js"
  },
  "/assets/biz.approvals-RH8ZdGeY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5be6-7qBKsabamaU2ejYPsr5VRLpWuPo"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 23526,
    "path": "../public/assets/biz.approvals-RH8ZdGeY.js"
  },
  "/assets/biz.goals-Sr03P2B6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91e3-HgGAhwj1RNgL0DfyD2LcguflFSk"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 37347,
    "path": "../public/assets/biz.goals-Sr03P2B6.js"
  },
  "/assets/biz.index-DZTBg2dE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e70e-ADmDZU7a4LSB0tsAsJs4Uvh8lWU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 59150,
    "path": "../public/assets/biz.index-DZTBg2dE.js"
  },
  "/assets/biz.crm-CwGaKfpI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4cf6e-z4fDUNn6e2J5uv8ZX99Qp2zuU6A"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 315246,
    "path": "../public/assets/biz.crm-CwGaKfpI.js"
  },
  "/assets/biz.plans-KcGp9oEx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6d7-UFCW8/jJ9e42IF9lJYWoUR5OCpQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1751,
    "path": "../public/assets/biz.plans-KcGp9oEx.js"
  },
  "/assets/biz.products-D9mLXsJq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"25f-dS4vxGoMOLLHKqET5MuZ7XkaBNg"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 607,
    "path": "../public/assets/biz.products-D9mLXsJq.js"
  },
  "/assets/biz.reports-BepVi1I8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4459-Q6c1hFTpr5gmNHiYarss0FRLGIY"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 17497,
    "path": "../public/assets/biz.reports-BepVi1I8.js"
  },
  "/assets/biz.sale-work-CsiX-Tv8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30a8-N8aIRoLtLlF4tlsJEVz5yA43oj4"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 12456,
    "path": "../public/assets/biz.sale-work-CsiX-Tv8.js"
  },
  "/assets/biz.settings-DutSvZvT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7c01-r12rDrI0i1vKjiaO4bZMDUS5BmU"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 31745,
    "path": "../public/assets/biz.settings-DutSvZvT.js"
  },
  "/assets/book-open-nKiVlsLc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"118-mEtD3P1ZHbCSKFYxxwoJAln5lHw"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 280,
    "path": "../public/assets/book-open-nKiVlsLc.js"
  },
  "/assets/brands._id-BGrpdVVZ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5d27-9CW6iLXduXqxF3b4jfj7RxXTyMQ"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 23847,
    "path": "../public/assets/brands._id-BGrpdVVZ.js"
  },
  "/assets/brands._id-Zk7jrHAd.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"af-KBlHOjjDajo7iUC3gG8Muru8Ybk"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 175,
    "path": "../public/assets/brands._id-Zk7jrHAd.js"
  },
  "/assets/brands.index-CWBnc6ax.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cdd-ls6/TqR/OdY7sILL7hb61S+O5xA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 7389,
    "path": "../public/assets/brands.index-CWBnc6ax.js"
  },
  "/assets/calendar-clock-T7zTyRjo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"17b-yOTiShrpH7Sk6DyBDtOI5r1yMlo"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 379,
    "path": "../public/assets/calendar-clock-T7zTyRjo.js"
  },
  "/assets/chart-BNO93k2H.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115d-YVNF1vyCB3+mgYi0VVxiQTW0TMQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 4445,
    "path": "../public/assets/chart-BNO93k2H.js"
  },
  "/assets/chevron-left-CxjnXE49.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"83-7cYCkYsm2/50l7WgbupUAyJaxpk"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 131,
    "path": "../public/assets/chevron-left-CxjnXE49.js"
  },
  "/assets/chevron-up-4dJhkcab.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"81-xiwAqjb4CwKLbh7jbMo8oz1yl7w"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 129,
    "path": "../public/assets/chevron-up-4dJhkcab.js"
  },
  "/assets/chinh-sach-bao-mat-CYj3VkQs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11cd-O2UHm5zoylWgOnXJSl1lh1mpx94"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 4557,
    "path": "../public/assets/chinh-sach-bao-mat-CYj3VkQs.js"
  },
  "/assets/circle-alert-BGocZ4Kf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fb-40Dv9kWkpPHFenAj8z62cuPJ42k"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 251,
    "path": "../public/assets/circle-alert-BGocZ4Kf.js"
  },
  "/assets/circle-check-CcrlT96H.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b3-9nSSeeQ2y+xGl8yhCoKS/lF7N18"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 179,
    "path": "../public/assets/circle-check-CcrlT96H.js"
  },
  "/assets/clock-CPXjpRtC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-mOAhAtrVYAHo4ZL6CaSob0h+CAg"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 170,
    "path": "../public/assets/clock-CPXjpRtC.js"
  },
  "/assets/clock-3-G5ut9Zpl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-sj1+vgHu+7HH+m0y4195mXv1z2Y"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 170,
    "path": "../public/assets/clock-3-G5ut9Zpl.js"
  },
  "/assets/command-MaOh4E1b.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3756-Q3YiyCmP7Ue15pxyOykO6uruLvI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 14166,
    "path": "../public/assets/command-MaOh4E1b.js"
  },
  "/assets/community-lOIo20kZ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b4f-v09Fna4bcaUBEurMbpc3A9vD1b4"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 2895,
    "path": "../public/assets/community-lOIo20kZ.js"
  },
  "/assets/copy-BefrlMvY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ed-k+AreOmGtZ2tq5J1xGKng+M2R7I"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 237,
    "path": "../public/assets/copy-BefrlMvY.js"
  },
  "/assets/database-BOc0b_fh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f4-NXjEdh4yuAnqBR6nesxVpOvRW0g"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 244,
    "path": "../public/assets/database-BOc0b_fh.js"
  },
  "/assets/deadline-DO2_x4NT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a58-EGEiEYqmVQoYw21y9K+o1B5znZE"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 2648,
    "path": "../public/assets/deadline-DO2_x4NT.js"
  },
  "/assets/deep-link-Cip1Q8Ki.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"14b-KMM6nhWPx5ijG/CVyRki4IgX0f0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 331,
    "path": "../public/assets/deep-link-Cip1Q8Ki.js"
  },
  "/assets/design-CSyAtAzQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b10-jJd9J8Cw5EpXBSJVkOFNLg+GvR4"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 2832,
    "path": "../public/assets/design-CSyAtAzQ.js"
  },
  "/assets/design.mockups-CWsGphDn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"476-ixQfHUERzsDRq5+Ly9PB+4teqCo"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1142,
    "path": "../public/assets/design.mockups-CWsGphDn.js"
  },
  "/assets/design.photo-HU0sorub.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"46f-9jLNXlgo/baY0HW/I8qjl/mBg+U"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1135,
    "path": "../public/assets/design.photo-HU0sorub.js"
  },
  "/assets/distribution.3k-CDBss6d3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4f5-FCwJpXn4X8ZnVjc145ke9D1FTiM"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1269,
    "path": "../public/assets/distribution.3k-CDBss6d3.js"
  },
  "/assets/design.reports-Bw_-5qnW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"470-EPuWuIPYxolnwgnrpQhpz3/mcZQ"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1136,
    "path": "../public/assets/design.reports-Bw_-5qnW.js"
  },
  "/assets/distribution.plans-kZGFiG9w.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31e-+SEs7vnG2siWX9UYFl8VRnXbvig"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 798,
    "path": "../public/assets/distribution.plans-kZGFiG9w.js"
  },
  "/assets/documentQueries-CdN3PMCY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d63-NDiSKOFYVTFZi0bsJz0Ymbz2Yog"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 3427,
    "path": "../public/assets/documentQueries-CdN3PMCY.js"
  },
  "/assets/documents-D653ogvf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13de-ia/BJDVfDp7tfeGsG5GUTbtOhrI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 5086,
    "path": "../public/assets/documents-D653ogvf.js"
  },
  "/assets/design.marketing-ChXIL8Wl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"47a-JmPP5wQGsMm6ORTOd8UE54QIDpk"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1146,
    "path": "../public/assets/design.marketing-ChXIL8Wl.js"
  },
  "/assets/download-DEAkXZRA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e9-fJ1JQq3uKXX1To04UkbURuGI9BU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 233,
    "path": "../public/assets/download-DEAkXZRA.js"
  },
  "/assets/ellipsis-CxZ4Zr_H.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e3-kOHcQCzX9dMQ443owP3hjTky7oI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 227,
    "path": "../public/assets/ellipsis-CxZ4Zr_H.js"
  },
  "/assets/external-link-BDQmidrT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fc-N0jfjIJYDG7WBUhuzLIzVyay1nc"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 252,
    "path": "../public/assets/external-link-BDQmidrT.js"
  },
  "/assets/file-check-corner-C4HGlaJg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13c-w/oLMvI7v4XACkjekguwCzhwSLI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 316,
    "path": "../public/assets/file-check-corner-C4HGlaJg.js"
  },
  "/assets/file-plus-corner-BkZU3fxm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"15e-xL3VVFnOb2Y2l5Cz5GmFRq67S0c"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 350,
    "path": "../public/assets/file-plus-corner-BkZU3fxm.js"
  },
  "/assets/finance.advance-CGB-7Bmb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-Y6Q/4pP0RLm8T/Ul07Tt75Fieb8"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 458,
    "path": "../public/assets/finance.advance-CGB-7Bmb.js"
  },
  "/assets/finance.incoming.index-BW4B2jR2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"827c-OjS7fRaufbZv+U1WrjQoHMKvYuk"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 33404,
    "path": "../public/assets/finance.incoming.index-BW4B2jR2.js"
  },
  "/assets/finance.incoming._id-Dnd8CDDv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"348c-FXEwyZK+GQn9oQgzZM1YeH+Cluc"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 13452,
    "path": "../public/assets/finance.incoming._id-Dnd8CDDv.js"
  },
  "/assets/finance.payment-B8KBXGiw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-qnYoOrEym8pea5E/kYbsWZSmizg"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 458,
    "path": "../public/assets/finance.payment-B8KBXGiw.js"
  },
  "/assets/finance.salary-BBnTKO2C.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d1-UKskidoPOGMNk6VmHIxgc+plVsc"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 465,
    "path": "../public/assets/finance.salary-BBnTKO2C.js"
  },
  "/assets/goals-Cxc9Pzof.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76e-B9chPDXvfYrfY8R97k++oIqmGvY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1902,
    "path": "../public/assets/goals-Cxc9Pzof.js"
  },
  "/assets/history-Bu7vmawk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ee-hN3cI4piyPEhs1iTkPy4/ZUH9C0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 238,
    "path": "../public/assets/history-Bu7vmawk.js"
  },
  "/assets/hooks-C0YciMc2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"135-w13VLcCJtAVxRS8x84CSZRO2hS4"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 309,
    "path": "../public/assets/hooks-C0YciMc2.js"
  },
  "/assets/image-Dcs4ybdp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10e-L+YRIJp++WyMu+VlqmB6PGc5KuU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 270,
    "path": "../public/assets/image-Dcs4ybdp.js"
  },
  "/assets/image-plus-B7Z48qjY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"16c-9gA7e5XtNCJR9fthNmdfjsHFEVY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 364,
    "path": "../public/assets/image-plus-B7Z48qjY.js"
  },
  "/assets/inbox-CKVnBHvQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6389-NRH5jhDDkPcMe/WQ/eRaZOGYqvY"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 25481,
    "path": "../public/assets/inbox-CKVnBHvQ.js"
  },
  "/assets/inbox-fmfYwpKM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11f-ObCzc2TaBiWAAYbpkdJBAGpA96E"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 287,
    "path": "../public/assets/inbox-fmfYwpKM.js"
  },
  "/assets/index-CxxoAp39.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"87d-0VApj1InD6I1BINw+BK1FsTu5gw"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 2173,
    "path": "../public/assets/index-CxxoAp39.js"
  },
  "/assets/k3-center-D83I6uwl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ec-dCTPIcOJumJ+0o94JrXbSdqIa6o"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 1260,
    "path": "../public/assets/k3-center-D83I6uwl.js"
  },
  "/assets/key-round-HdICIdO-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"164-aaj5R3qc/USUkEnvVuX44m5fUDg"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 356,
    "path": "../public/assets/key-round-HdICIdO-.js"
  },
  "/assets/k3_.unit._unit-DFX-E4p-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"508-MAkK6JMyC/AC5FBo9R0NhmlkyYA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1288,
    "path": "../public/assets/k3_.unit._unit-DFX-E4p-.js"
  },
  "/assets/leave-ILvcMibg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8356-e10sRar7NsX1RkIVgEWlE1YJwqc"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 33622,
    "path": "../public/assets/leave-ILvcMibg.js"
  },
  "/assets/link-2-ooYGurqN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-zpwBVrfsCWZaccDKHheuM7GhwUE"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 243,
    "path": "../public/assets/link-2-ooYGurqN.js"
  },
  "/assets/link-BdbUj_DR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"101-ZUX0WCGPJR3JWPE1WQ1DzCSupO4"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 257,
    "path": "../public/assets/link-BdbUj_DR.js"
  },
  "/assets/loader-circle-h5Fek0oT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91-bxrI/W8t9Q8f4Q/vANR93yfTZMU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 145,
    "path": "../public/assets/loader-circle-h5Fek0oT.js"
  },
  "/assets/info-BVxpIA_n.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cd-zYO3Er8uwv3Yrt7wFD3GBjKtrnw"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 205,
    "path": "../public/assets/info-BVxpIA_n.js"
  },
  "/assets/local._id-BllYLy0v.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aee-2H/RRKHM0H/pp5Mlexi2hZQ8b2k"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 10990,
    "path": "../public/assets/local._id-BllYLy0v.js"
  },
  "/assets/local.index-Mm8DFPj0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"18cb-wI1P8bMupPBB5orH5X+x1JtUpwU"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 6347,
    "path": "../public/assets/local.index-Mm8DFPj0.js"
  },
  "/assets/lock-keyhole-DtiineDI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"100-u0ODFiOp4xmsCxOYzGTbS0ob0Vk"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 256,
    "path": "../public/assets/lock-keyhole-DtiineDI.js"
  },
  "/assets/logic--0T6kFWX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3718-75OfgoUIrPcr9r2hgDpsGrRKcWQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 14104,
    "path": "../public/assets/logic--0T6kFWX.js"
  },
  "/assets/logic-BfUcCfgH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2846-n2O9e490YtIO92bBcgSGTImfzEA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 10310,
    "path": "../public/assets/logic-BfUcCfgH.js"
  },
  "/assets/lock-ztn4jzEG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cf-E/p7uZOez3y7CMsvyHJnJllr6NI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 207,
    "path": "../public/assets/lock-ztn4jzEG.js"
  },
  "/assets/logic-CRLOGxw8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c01-xyhvppXbcjB9+GVWIlhiYWJhSSM"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 3073,
    "path": "../public/assets/logic-CRLOGxw8.js"
  },
  "/assets/logic-Cf66cBJx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cc0-k5Ay59zcUKNEDmybZM1xpeI7Uq8"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 3264,
    "path": "../public/assets/logic-Cf66cBJx.js"
  },
  "/assets/login-BsJJaY6s.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cf4-a9Hh0vIaa4pUaRvTovYNbpUqd7c"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 7412,
    "path": "../public/assets/login-BsJJaY6s.js"
  },
  "/assets/marketing.plans-sYVrw5UX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31c-mZanmyEA+ISE2klSbww3IdZ/NlI"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 796,
    "path": "../public/assets/marketing.plans-sYVrw5UX.js"
  },
  "/assets/marketing.3k-C4dfEHc4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50b-rL3Hl1ZZV93wNVfYmvp15VSAV1o"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1291,
    "path": "../public/assets/marketing.3k-C4dfEHc4.js"
  },
  "/assets/marketingSpecialties-CmE9xKNy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26d-bmVKtFj66ymSKxjYGqXjW9ZpD+M"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 621,
    "path": "../public/assets/marketingSpecialties-CmE9xKNy.js"
  },
  "/assets/message-circle-DJsui3Mq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52b-ZUF5JWm3jg3oCiFf2t2fxs4uA7k"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1323,
    "path": "../public/assets/message-circle-DJsui3Mq.js"
  },
  "/assets/minus-Cg5AB8WQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76-iyFAglAojkg4FIq2+Ds7V8jibwc"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 118,
    "path": "../public/assets/minus-Cg5AB8WQ.js"
  },
  "/assets/index-DkOV1_AO.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"37da-OYy2kqd4eNahPNDOYVCdTo40IA8"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 14298,
    "path": "../public/assets/index-DkOV1_AO.js"
  },
  "/assets/index-C4pnrWS_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fa096-Ph3baxKt1uPxbyMkLHihDT4xq5s"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1024150,
    "path": "../public/assets/index-C4pnrWS_.js"
  },
  "/assets/model-DITT3R7P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"810-c/9bX6G0ogpaCeCOb6Ehqa9jRMU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 2064,
    "path": "../public/assets/model-DITT3R7P.js"
  },
  "/assets/network-CjSAIJOt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"181-pOdB5lvIMTcbKHYR/+2voaDbzJQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 385,
    "path": "../public/assets/network-CjSAIJOt.js"
  },
  "/assets/okrs-whr4UUO-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1e3-tre08kEVOV1hyAtzg+imHkmJ3s0"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 483,
    "path": "../public/assets/okrs-whr4UUO-.js"
  },
  "/assets/operations_.3k-accounting-JPAC6lBR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fa-sc8DY4FX0XwC4zDDRPsLIbNNbmY"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1274,
    "path": "../public/assets/operations_.3k-accounting-JPAC6lBR.js"
  },
  "/assets/operations_.3k-CHDdW08c.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fb-Ii9s2ceS4bSRhqcx+5jMpE26oFk"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1275,
    "path": "../public/assets/operations_.3k-CHDdW08c.js"
  },
  "/assets/operations_.3k-hr-ZYrCdaRB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"509-YkPG0+PFdBPcQZSlF1KzjY1PO5k"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1289,
    "path": "../public/assets/operations_.3k-hr-ZYrCdaRB.js"
  },
  "/assets/okr-DdY_Uxg-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d7d9-QRg9hYlVqlvRM9E8Er+hOBf0Jz4"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 55257,
    "path": "../public/assets/okr-DdY_Uxg-.js"
  },
  "/assets/order-quotes._id-CXbRpzNA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6eed-aOKBS34ZnbOI0QNClwmkaf14ehk"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 28397,
    "path": "../public/assets/order-quotes._id-CXbRpzNA.js"
  },
  "/assets/order-quotes.index-CHiWpd--.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4a51-3l0cn7eiNclo7j4PuV8g3Rq3mp8"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 19025,
    "path": "../public/assets/order-quotes.index-CHiWpd--.js"
  },
  "/assets/order-quotes.new-DQ5yKmIq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"63b0-FqM5j/wb3TQZlk+B/vW8AbrFnlE"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 25520,
    "path": "../public/assets/order-quotes.new-DQ5yKmIq.js"
  },
  "/assets/order-quotes.report-CBRT_hhQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8dfb-HtLszIu7MT/u0FgX9mxJwDUkKc8"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 36347,
    "path": "../public/assets/order-quotes.report-CBRT_hhQ.js"
  },
  "/assets/order-tracking.index-DOeO2O-Y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"531d-Tlno6zvwWmriGDoZNnGUpAPFFAY"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 21277,
    "path": "../public/assets/order-tracking.index-DOeO2O-Y.js"
  },
  "/assets/order-tracking._id-C2L_KM6Q.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"75fa-XhvMUFEhqVrw1gSA3rJqqTnTuiA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 30202,
    "path": "../public/assets/order-tracking._id-C2L_KM6Q.js"
  },
  "/assets/orders-BHzwHEVY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ce-c1W2wIddrpsl2dOGvnGIAw0QWMg"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 1230,
    "path": "../public/assets/orders-BHzwHEVY.js"
  },
  "/assets/organization-B1zv3K_V.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"662-mXn/h6NM5wAp7RSWP4t7isqsRgY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 1634,
    "path": "../public/assets/organization-B1zv3K_V.js"
  },
  "/assets/organization-Bd-Yruxc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a642-1artaBiJQ3mWoK7z2OXZ1f7JPr8"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 42562,
    "path": "../public/assets/organization-Bd-Yruxc.js"
  },
  "/assets/paperclip-Qbw6PNrN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ea-G7ALUm/OI2j2qR6txaK2GtGlF2M"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 234,
    "path": "../public/assets/paperclip-Qbw6PNrN.js"
  },
  "/assets/pencil-CNDq6Hrp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115-MFExo/GtaPr5JET4+9fHs5kvxGc"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 277,
    "path": "../public/assets/pencil-CNDq6Hrp.js"
  },
  "/assets/pencil-line-ATx4B8ES.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13f-rtj5k9xhAPacSTo+DsHU3HFUg1g"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 319,
    "path": "../public/assets/pencil-line-ATx4B8ES.js"
  },
  "/assets/pending-knxaNPS9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94e-bZOZ05LR+81rvTCurCVFTZ9glPw"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 2382,
    "path": "../public/assets/pending-knxaNPS9.js"
  },
  "/assets/percent-CHNf83-r.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-o3F3hEu74mqKZv56tP5VD7n/iGk"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 243,
    "path": "../public/assets/percent-CHNf83-r.js"
  },
  "/assets/phone-B1d6OpZj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"143-TpV7aLCevrHXx53qTRpcyDdi4+k"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 323,
    "path": "../public/assets/phone-B1d6OpZj.js"
  },
  "/assets/play-DLoz4Gb7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"bf-HdJRdY2KDy5KOg4v/vwmKG6svOI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 191,
    "path": "../public/assets/play-DLoz4Gb7.js"
  },
  "/assets/plus-C7y3xQcj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9a-vRXCYGedzE2p8pis06vx0ZEqWts"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 154,
    "path": "../public/assets/plus-C7y3xQcj.js"
  },
  "/assets/procurement_.suppliers-Dg5d04wb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8536-KYy/1K/0RzKXAciN5HP6ShSofhA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 34102,
    "path": "../public/assets/procurement_.suppliers-Dg5d04wb.js"
  },
  "/assets/profile-DN7B25eo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2a46-zw82ISzAflHLh37ZAY2bU+wwsiM"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 10822,
    "path": "../public/assets/profile-DN7B25eo.js"
  },
  "/assets/refresh-cw-CqVt9yJq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"142-/rtHFyN8K9Bmz/ZBI8MRcwF45pk"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 322,
    "path": "../public/assets/refresh-cw-CqVt9yJq.js"
  },
  "/assets/queries-DvVoFhfH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a03-aR8C62HMt48Qas1jO8oAWBvG5bE"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 2563,
    "path": "../public/assets/queries-DvVoFhfH.js"
  },
  "/assets/register-CziIIxFk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11a2-VivUNOdGtQ2RhKxzf4X1JY9qWCg"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 4514,
    "path": "../public/assets/register-CziIIxFk.js"
  },
  "/assets/reset-password-Sj3S0GbN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f95-DjVWM9P35uIP3dVgfEnsw29yLgk"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 3989,
    "path": "../public/assets/reset-password-Sj3S0GbN.js"
  },
  "/assets/rollingQueries-BZaLHaUt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9ec-8NkkjI3tTsN86uP5rto4dkx1+10"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 2540,
    "path": "../public/assets/rollingQueries-BZaLHaUt.js"
  },
  "/assets/rotate-ccw-DtrSsV1J.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c9-a3bkbEurQheHYAoaFDqfpSh/hVY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 201,
    "path": "../public/assets/rotate-ccw-DtrSsV1J.js"
  },
  "/assets/rotate-cw-DlBbPR7v.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca-hrFgMKs63wQEaxUWF71UrE4L3eg"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 202,
    "path": "../public/assets/rotate-cw-DlBbPR7v.js"
  },
  "/assets/sao.admin-DzMj42J7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b9-hbrfmFnUxT7852vg/uPwjx8GI1s"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 441,
    "path": "../public/assets/sao.admin-DzMj42J7.js"
  },
  "/assets/sao.earn-DQXikYSs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-avwnnuCnxnYo7EvmQo91JRaKAl8"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 440,
    "path": "../public/assets/sao.earn-DQXikYSs.js"
  },
  "/assets/sao.index-DbSMrNoo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ba-fYNlKhmqxz59GrQCvRGvcqtdmwc"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 442,
    "path": "../public/assets/sao.index-DbSMrNoo.js"
  },
  "/assets/sao.leaderboard-BQx5COSU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1afc-Rq1ACrSUHzPr/VbdGso9X1/Og4Q"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 6908,
    "path": "../public/assets/sao.leaderboard-BQx5COSU.js"
  },
  "/assets/sao.shop-SZMIP1ji.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-bQ90pXgcvmYVYEaZpWLhfsxD5qo"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 440,
    "path": "../public/assets/sao.shop-SZMIP1ji.js"
  },
  "/assets/send-D026caVz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123-us4lgp5KNw4Kva+bvMI51/JHiFU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 291,
    "path": "../public/assets/send-D026caVz.js"
  },
  "/assets/select-bCRQ-Cr9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"56b7-FuLhvKoeaE0e7CTE/kzd4Jiz/LY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 22199,
    "path": "../public/assets/select-bCRQ-Cr9.js"
  },
  "/assets/settings-2-tswd7jaZ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fd-3Mgnxu+HdeR4IjzZOLEitxgZJGY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 253,
    "path": "../public/assets/settings-2-tswd7jaZ.js"
  },
  "/assets/settings-Q9-Yd1_u.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"db09-s+edTtnhS8EMMJw+lFGNg386pZo"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 56073,
    "path": "../public/assets/settings-Q9-Yd1_u.js"
  },
  "/assets/shield-alert-blL_nfSg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"162-0Eubm/aegALsyzMy08lXDinAy8c"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 354,
    "path": "../public/assets/shield-alert-blL_nfSg.js"
  },
  "/assets/showroom-Cac5Y9se.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"183a-Lt18nfigPoAUNLYRP1Ygg8oUyHU"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 6202,
    "path": "../public/assets/showroom-Cac5Y9se.js"
  },
  "/assets/shield-check-BWFYfiPJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141-In8UJDpRrbhJP61XCUaB4070X20"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 321,
    "path": "../public/assets/shield-check-BWFYfiPJ.js"
  },
  "/assets/showroom_.plans-BGgxAFMo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"312-yjOCXaPIQC0JGPPKyBFE0lbQerk"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 786,
    "path": "../public/assets/showroom_.plans-BGgxAFMo.js"
  },
  "/assets/showroom_.3k-CwGuib9D.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4e2-xwFjJNkr4CSCLdWGxPmdkx/ciwc"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1250,
    "path": "../public/assets/showroom_.3k-CwGuib9D.js"
  },
  "/assets/showroom_.shifts-DbFw13Ej.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b07-o1DtaSavG1JFiSx18wg+Po7T3BA"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 31495,
    "path": "../public/assets/showroom_.shifts-DbFw13Ej.js"
  },
  "/assets/showroom_.suppliers-DtqBFgK5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"29-crG9x4dYeQi7xsfEfaRvCOejUcg"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 41,
    "path": "../public/assets/showroom_.suppliers-DtqBFgK5.js"
  },
  "/assets/signal-BXuQasbk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10d-IjyWOMOSSGJ4PlNTRJlqA0XQbto"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 269,
    "path": "../public/assets/signal-BXuQasbk.js"
  },
  "/assets/signals.index-CN9BO11S.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"359-lp2UTowP6E0XHS17iODfa8NonFs"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 857,
    "path": "../public/assets/signals.index-CN9BO11S.js"
  },
  "/assets/skeleton-C0w_oen5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b1-bFFhwZSDHxmHiaXY3grkkKzYLyc"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 177,
    "path": "../public/assets/skeleton-C0w_oen5.js"
  },
  "/assets/signals.report-DOozGUTh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"dc8e-9OmbSgo2zfckJLfI6AzFWj2fX5Y"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 56462,
    "path": "../public/assets/signals.report-DOozGUTh.js"
  },
  "/assets/social.index-veqWySmF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"24ec-Rg2sqXbRjfO17HIBak43e/iBxM4"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 9452,
    "path": "../public/assets/social.index-veqWySmF.js"
  },
  "/assets/social._id-69iYGjML.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52ca-sdgxVQlw1DE4EYIk8kyuCf4P+4E"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 21194,
    "path": "../public/assets/social._id-69iYGjML.js"
  },
  "/assets/table-Dh-0p8Sg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d2-F9993LWiFs/5AFW6df9jZ4SAXOE"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 466,
    "path": "../public/assets/table-Dh-0p8Sg.js"
  },
  "/assets/states-D4afSZ3f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"196c-V9/VQglvB2uYaw/p2c4lTYhUnhY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 6508,
    "path": "../public/assets/states-D4afSZ3f.js"
  },
  "/assets/styles-CV3pp-lq.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"35668-756TIfLTNmyMEcQZaoYGt8lYdEY"',
    "mtime": "2026-12-31T10:39:51.614Z",
    "size": 218728,
    "path": "../public/assets/styles-CV3pp-lq.css"
  },
  "/assets/tabs-C0oYSH4N.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca1-I9Eb1mxuEhqsboGGMrozFS2DVgY"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 3233,
    "path": "../public/assets/tabs-C0oYSH4N.js"
  },
  "/assets/table-hvezgQwS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62c-ThUQJgfGfI/cFwwLMswGpZsIWYc"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 1580,
    "path": "../public/assets/table-hvezgQwS.js"
  },
  "/assets/textarea-CjcA-TpP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c7-CI7E5DyztpnQXmNuz2iQtNIjvcQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 455,
    "path": "../public/assets/textarea-CjcA-TpP.js"
  },
  "/assets/timer-CzUijh3j.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ef-1XkZfnhlnpqLyo7NZZd/fEjGOK0"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 239,
    "path": "../public/assets/timer-CzUijh3j.js"
  },
  "/assets/trash-2-Cf2Ta40I.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"149-P+z/iksMyhqn5sHEtY4nIR0m6GE"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 329,
    "path": "../public/assets/trash-2-Cf2Ta40I.js"
  },
  "/assets/trending-up-aMti4yk9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b0-N+K0fjzZ9YAFdmmtPBi26jgecBs"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 176,
    "path": "../public/assets/trending-up-aMti4yk9.js"
  },
  "/assets/triangle-alert-C39I616z.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10a-Jx2fZ/bzekhmW0/5PdAOrrcQ+P8"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 266,
    "path": "../public/assets/triangle-alert-C39I616z.js"
  },
  "/assets/types-D7FysIDo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cefc-cTqwq67EB0tsjXpoTn+q0+xDJ0I"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 52988,
    "path": "../public/assets/types-D7FysIDo.js"
  },
  "/assets/types-DhkhfAIe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"170-myihNqV4A5r7RLorhogqZw5C7ok"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 368,
    "path": "../public/assets/types-DhkhfAIe.js"
  },
  "/assets/undo-2-HrKEoenc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d1-eS7lCcongFNC+Q+n7ddeYCe48MI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 209,
    "path": "../public/assets/undo-2-HrKEoenc.js"
  },
  "/assets/useRecordContext-CqzcwHO-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c2-TC7eAK/xQeE72yQQ7pVaBrETKU4"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 450,
    "path": "../public/assets/useRecordContext-CqzcwHO-.js"
  },
  "/assets/user-plus-Btmx5Q4Z.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"137-Q7nAIQynoxgNXaDk8lrZK3DFZoQ"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 311,
    "path": "../public/assets/user-plus-Btmx5Q4Z.js"
  },
  "/assets/user-round-BLFzo_Jy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b7-N0knAZR7xtXGT7MX5KKKA6JjVnQ"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 183,
    "path": "../public/assets/user-round-BLFzo_Jy.js"
  },
  "/assets/videos-vL5S95Fi.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7e4f-NHLbP7TKHrynxN8BMY5umpWU81s"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 32335,
    "path": "../public/assets/videos-vL5S95Fi.js"
  },
  "/assets/web-chat--ogDTzmc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6289-hdykIcLYkA1F4iTFpWPnG64tAyI"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 25225,
    "path": "../public/assets/web-chat--ogDTzmc.js"
  },
  "/assets/web-chat-D8A3pxOz.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"492f-faJsiAMfrekp8X/DaUU2jH/LXMM"',
    "mtime": "2026-12-31T10:39:51.621Z",
    "size": 18735,
    "path": "../public/assets/web-chat-D8A3pxOz.css"
  },
  "/assets/web-contents-CIIUEqPb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3d2d-PJ240TehOLLs+x9huO57+YifDMg"',
    "mtime": "2026-12-31T10:39:51.622Z",
    "size": 15661,
    "path": "../public/assets/web-contents-CIIUEqPb.js"
  },
  "/assets/websites.index-j_Sy55xj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ec0-+u//B45EV0JV9CWRsNrgnOyu4pw"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 11968,
    "path": "../public/assets/websites.index-j_Sy55xj.js"
  },
  "/assets/websites._id-Zb_iIZlU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2372a-a24z2sT3nfE1c1zARb2F3JdYbho"',
    "mtime": "2026-12-31T10:39:51.623Z",
    "size": 145194,
    "path": "../public/assets/websites._id-Zb_iIZlU.js"
  },
  "/assets/xlsx-CNerDvZX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"68c87-iYcdqLSg6nl18J6BABJp3meqVNI"',
    "mtime": "2026-12-31T10:39:51.623Z",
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
