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
    "mtime": "2026-12-07T07:48:16.077Z",
    "size": 32154,
    "path": "../public/favicon.ico"
  },
  "/icon-192.png": {
    "type": "image/png",
    "etag": '"36b4-YWcDOSbaLkUhiVoCrebY+LQ8qVE"',
    "mtime": "2026-12-07T07:48:16.077Z",
    "size": 14004,
    "path": "../public/icon-192.png"
  },
  "/icon-512.png": {
    "type": "image/png",
    "etag": '"d90d-UP4IyUkRtC/OyUZa3DaU9rnV0Cs"',
    "mtime": "2026-12-07T07:48:16.077Z",
    "size": 55565,
    "path": "../public/icon-512.png"
  },
  "/manifest.webmanifest": {
    "type": "application/manifest+json",
    "etag": '"156-YQazqEnYO2sweEgBE5bi4FFdSEc"',
    "mtime": "2026-12-07T07:48:16.077Z",
    "size": 342,
    "path": "../public/manifest.webmanifest"
  },
  "/push-sw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d8-W2lClFmR2t00ZIo7niFiQyWSNJY"',
    "mtime": "2026-12-07T07:48:16.077Z",
    "size": 1240,
    "path": "../public/push-sw.js"
  },
  "/downloads/suviet-base-chat.zip": {
    "type": "application/zip",
    "etag": '"6447-MR8R00/QgOzd9R1tnW9YjAMz1cs"',
    "mtime": "2026-12-07T07:48:16.077Z",
    "size": 25671,
    "path": "../public/downloads/suviet-base-chat.zip"
  },
  "/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html": {
    "type": "text/html; charset=utf-8",
    "etag": '"e9-0msWlQLZoGsdVHn5aYRcZwE/oDw"',
    "mtime": "2026-12-07T07:48:16.077Z",
    "size": 233,
    "path": "../public/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html"
  },
  "/assets/AccountsSettings-eU__kD3r.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7272-cs71cy/enx/gkP0+N92ubHwuMmA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 29298,
    "path": "../public/assets/AccountsSettings-eU__kD3r.js"
  },
  "/assets/AppointmentPermissionSummary-1L9h10yv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d2b-Hp/cPLfIrYKEEdlMajw9y4wpk7g"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 3371,
    "path": "../public/assets/AppointmentPermissionSummary-1L9h10yv.js"
  },
  "/assets/BarChart-CZipjEYo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c3bf-RDRzVJsqorWDcfG5eW+UXbMd5vo"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 377791,
    "path": "../public/assets/BarChart-CZipjEYo.js"
  },
  "/assets/Biz3K-Cn-4bmff.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"28317-tvCL9UoIxQ1NUsmCYBW11wR0n8A"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 164631,
    "path": "../public/assets/Biz3K-Cn-4bmff.js"
  },
  "/assets/BizDeadlineEditor-8EB_sixV.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30aa-KFpJ1uDL+jVWUftGaE4nWn9tRUI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 12458,
    "path": "../public/assets/BizDeadlineEditor-8EB_sixV.js"
  },
  "/assets/BizLateRequest-ildKIhwy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f16-oBYTuzWDbGIIRzGbSeXIcfS1MbE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 3862,
    "path": "../public/assets/BizLateRequest-ildKIhwy.js"
  },
  "/assets/BizDocuments-Gf65Pxxm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d020-BksaXXFr7OYW38e1i8rIloyAqGc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 53280,
    "path": "../public/assets/BizDocuments-Gf65Pxxm.js"
  },
  "/assets/CartesianGrid-CQokhNAT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1a70-QwPKDqarQ72x5lUwawlNtdBJ8KQ"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 6768,
    "path": "../public/assets/CartesianGrid-CQokhNAT.js"
  },
  "/assets/CenterPlans-CfuRFTQb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"352a-gaPpoQZpkAVSjQPQA5K2frQ/C28"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 13610,
    "path": "../public/assets/CenterPlans-CfuRFTQb.js"
  },
  "/assets/ChangePasswordForm-CUfectEZ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"844-6PL9QM/SGsY+oZAf6X5MqMWoMGk"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2116,
    "path": "../public/assets/ChangePasswordForm-CUfectEZ.js"
  },
  "/assets/ChatPanel-C_Lc4F2A.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d39-Im3dBHlzwfrBFL8jg6kI/ZX6cew"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 19769,
    "path": "../public/assets/ChatPanel-C_Lc4F2A.js"
  },
  "/assets/Common-1ZMusPyz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62f-uvNnBKllq/WWQYEASoi4sYuU9Tk"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1583,
    "path": "../public/assets/Common-1ZMusPyz.js"
  },
  "/assets/ChipiAssistant-CTvpIU9o.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5fee-nsVtrZe5yL7l84lQFOJsIbCHv0Q"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 24558,
    "path": "../public/assets/ChipiAssistant-CTvpIU9o.js"
  },
  "/assets/CommunityFeed-DACV1He5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3fe4-NhzoHwQhWFy+i3XMJVMqNVaKghI"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 16356,
    "path": "../public/assets/CommunityFeed-DACV1He5.js"
  },
  "/assets/ConfirmationDialog-65eCe5Na.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c7-pUEYryZF5xj/GC/9wvnhuXuzd5M"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 1479,
    "path": "../public/assets/ConfirmationDialog-65eCe5Na.js"
  },
  "/assets/ContentDetail-BtSxzVHA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"82a0-jFMj6Fa7SuhowA1DOcfvIBXjeXg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 33440,
    "path": "../public/assets/ContentDetail-BtSxzVHA.js"
  },
  "/assets/ContentForm-BR8iPt3t.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4491-0LAs6vZ7es2NlRSuNNucZYHuwzo"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 17553,
    "path": "../public/assets/ContentForm-BR8iPt3t.js"
  },
  "/assets/DesignAssigneePicker-C9779PRe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1027-H19CE5IgQwt4tOI1p2ccVIXIv28"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 4135,
    "path": "../public/assets/DesignAssigneePicker-C9779PRe.js"
  },
  "/assets/DesignReviewerPicker-CxhFviJ0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94a-HDOc//3Wr4lqxRHwuH3csDjrvqE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2378,
    "path": "../public/assets/DesignReviewerPicker-CxhFviJ0.js"
  },
  "/assets/DesignWork-DlvEJ3g8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"160cf-EbqyLim6hDA/W0NTB35OcBdYWXc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 90319,
    "path": "../public/assets/DesignWork-DlvEJ3g8.js"
  },
  "/assets/FbLeadsSettings-C2FDcmZq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7662-KgG3L0GPMre+zZ8r6XBy9QoATZM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 30306,
    "path": "../public/assets/FbLeadsSettings-C2FDcmZq.js"
  },
  "/assets/FinanceRequests-BN4Fi9Pm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"114f3-5cY8r053gomfr5/0lSQQKv/03/U"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 70899,
    "path": "../public/assets/FinanceRequests-BN4Fi9Pm.js"
  },
  "/assets/FunctionSettings-SsimIWGk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1370-+H2nzP9y6mTsbNEwlaYULsiI3U8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 4976,
    "path": "../public/assets/FunctionSettings-SsimIWGk.js"
  },
  "/assets/JobTimes-BUCe5UIH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ead-Vw3j2pLWSAu9czlH786fqdCDbAA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 11949,
    "path": "../public/assets/JobTimes-BUCe5UIH.js"
  },
  "/assets/K3CommonWorkspace-DbS-iUy0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"18ed9-DqfXnHgfnnTpJsLb/zZK+laU3o4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 102105,
    "path": "../public/assets/K3CommonWorkspace-DbS-iUy0.js"
  },
  "/assets/LeaveReport-CFTEpNiF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"453d-uQhE7eELDVg8lN1VmeDfogqi8ZM"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 17725,
    "path": "../public/assets/LeaveReport-CFTEpNiF.js"
  },
  "/assets/LeaveSettings-CxDCfVDq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b1f-p8QVa8fk9sHaQkRAo2Fj+5pA3t4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 31519,
    "path": "../public/assets/LeaveSettings-CxDCfVDq.js"
  },
  "/assets/Line-CT2Z3lZB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ab1-lD64BywdmtAHa12gGT4BTubyH5M"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 10929,
    "path": "../public/assets/Line-CT2Z3lZB.js"
  },
  "/assets/LineChart-MrhhpmuP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"106-dQ7eSJwgnQKS9Ij3jpov2CPDDCs"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 262,
    "path": "../public/assets/LineChart-MrhhpmuP.js"
  },
  "/assets/ManualEntry-1uZcTh55.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26f0-hrbp1nvIm8XOfNtqX+PSDESqBHg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 9968,
    "path": "../public/assets/ManualEntry-1uZcTh55.js"
  },
  "/assets/OqCommon-BvNDRcow.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1f1c-XmOairbLBRoMEYFappWVNHk93vs"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 7964,
    "path": "../public/assets/OqCommon-BvNDRcow.js"
  },
  "/assets/OrgChart-B_hk3yWf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3c2b-xso2+hAPUvdEL4BxvgL/m9BD+aQ"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 15403,
    "path": "../public/assets/OrgChart-B_hk3yWf.js"
  },
  "/assets/OrgUnitDrawer-CkiLzGL7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"33e1-A4MytqbtCfaAQO7EWZnT2h3py7Y"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 13281,
    "path": "../public/assets/OrgUnitDrawer-CkiLzGL7.js"
  },
  "/assets/OrganizationAppointment-D_5MdGLz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"176a-DRnNoOnBidYG0G2B8qIE29qGWKc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 5994,
    "path": "../public/assets/OrganizationAppointment-D_5MdGLz.js"
  },
  "/assets/OrganizationChange-DFIaIS2X.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8fc-JdPCq6Hxg/YjtIgFfQHKMynvJ3U"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2300,
    "path": "../public/assets/OrganizationChange-DFIaIS2X.js"
  },
  "/assets/PermissionCleanup-C-i1Itk9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2bf0-VgtRd3HvMRaimvFMjFj0IkKG2t0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 11248,
    "path": "../public/assets/PermissionCleanup-C-i1Itk9.js"
  },
  "/assets/PermissionGate-D5gZlwEX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"410-+A4JY18bzncM0tPLTm5nBd1aCXM"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 1040,
    "path": "../public/assets/PermissionGate-D5gZlwEX.js"
  },
  "/assets/PersonalPerformance-D0cNBh99.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"354e-96D2/zQBmlStIpx/pfepe7kpks4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 13646,
    "path": "../public/assets/PersonalPerformance-D0cNBh99.js"
  },
  "/assets/PieChart-mbap5Mpz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"657b-BQnZsMWF15U9v1riIHqxzEVXDP8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 25979,
    "path": "../public/assets/PieChart-mbap5Mpz.js"
  },
  "/assets/RewardPopup-BdJ0B3FE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b11-MppShoW1SYxeFIMbul6N6Bck+zI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2833,
    "path": "../public/assets/RewardPopup-BdJ0B3FE.js"
  },
  "/assets/RoleCatalog-C5aynSuK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4c92-y6nOq3Z8acGOm9hiqEWup1WXydc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 19602,
    "path": "../public/assets/RoleCatalog-C5aynSuK.js"
  },
  "/assets/SaoPages-Dhc8rt5P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5cd5-6lVddiiU7FyanLbm0zny/kwI3k0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 23765,
    "path": "../public/assets/SaoPages-Dhc8rt5P.js"
  },
  "/assets/SignalsUi-BeeBkCb6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1462a-UxNHrvUN8RgsFDESIbLLoveUQrc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 83498,
    "path": "../public/assets/SignalsUi-BeeBkCb6.js"
  },
  "/assets/SocialPostDetail-DrsO4N1f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2e90-8OVIecsmHcLj3TqbycWgITEmUBA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 11920,
    "path": "../public/assets/SocialPostDetail-DrsO4N1f.js"
  },
  "/assets/SpecialtyStaffPicker-CtZ26nIR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"73f-6wPiHcI/ByU0qymymCLiKsLYkn4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1855,
    "path": "../public/assets/SpecialtyStaffPicker-CtZ26nIR.js"
  },
  "/assets/StatusBadge-HAtrP6HM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1832-y+qv9/lOdhmsNYmHuxG6JmVxWPY"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 6194,
    "path": "../public/assets/StatusBadge-HAtrP6HM.js"
  },
  "/assets/StaffPermissionEditor-D9dOEGiB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6c55-JIyzofSyzX4oVeawzAPrbS5ad1E"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 27733,
    "path": "../public/assets/StaffPermissionEditor-D9dOEGiB.js"
  },
  "/assets/TitleRoleDefaults-BQ4RCZbX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1abc-lyT66ex1PDi2t6wAwTKVv4EnBMI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 6844,
    "path": "../public/assets/TitleRoleDefaults-BQ4RCZbX.js"
  },
  "/assets/ZaloInteractionReminder-BLLlPh-e.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141a-p42xQ7aRtLO+aGT2r403zEVvVH8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 5146,
    "path": "../public/assets/ZaloInteractionReminder-BLLlPh-e.js"
  },
  "/assets/ai-knowledge-CCfaesv4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4185-+QJSBMubj3xp2F6Un86JXwhTj7w"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 16773,
    "path": "../public/assets/ai-knowledge-CCfaesv4.js"
  },
  "/assets/alert-dialog-C8uEhk9J.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123f-l82BaiKDv8RlAoooEfbXI3P5eRw"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 4671,
    "path": "../public/assets/alert-dialog-C8uEhk9J.js"
  },
  "/assets/api-BAqGThHD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"945-9dMSuvjC6EWbvkKcYDAXLqtTjSY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2373,
    "path": "../public/assets/api-BAqGThHD.js"
  },
  "/assets/api-Bs8uB3yM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"178-/WTYXmE9Kdou6F5GgnNvMCxJeTg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 376,
    "path": "../public/assets/api-Bs8uB3yM.js"
  },
  "/assets/api-D1InIAAK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"449-0rpfU0xpxbULcxZmYEqx12YHpdA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1097,
    "path": "../public/assets/api-D1InIAAK.js"
  },
  "/assets/api-D7jr6udW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cbb-LeArA6sdSORCVLcXz8kmqEOQvgw"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 3259,
    "path": "../public/assets/api-D7jr6udW.js"
  },
  "/assets/approvals-DmkuKlPm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aa2-Atrqb8JXRTuqBi/8gJ5F2ab+gkE"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 10914,
    "path": "../public/assets/approvals-DmkuKlPm.js"
  },
  "/assets/archive-DZGvvCc_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fe-FCpAeoHzFFL4sAG0zaA05OTcCtc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 254,
    "path": "../public/assets/archive-DZGvvCc_.js"
  },
  "/assets/arrow-right-B8kQYhcx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a6-F0hXO5Shh5wm+Vch146sKPW6POA"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 166,
    "path": "../public/assets/arrow-right-B8kQYhcx.js"
  },
  "/assets/area-C9m7P8Y4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"21f-N1uoea9H/+DPkUbtihESFuwj6yY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 543,
    "path": "../public/assets/area-C9m7P8Y4.js"
  },
  "/assets/assistant.functions-BnwZ3cgB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"496-PD/PjgQQBaZmpc/RpBG16ARCXG8"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 1174,
    "path": "../public/assets/assistant.functions-BnwZ3cgB.js"
  },
  "/assets/arrow-right-left-CeoC6qfU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f9-DlEJadttTHJXuZeex5OT6b5/em4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 249,
    "path": "../public/assets/arrow-right-left-CeoC6qfU.js"
  },
  "/assets/biz.3k-DeozhDAF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"391-35OdYZhOAR6xa1VOHXnOuMhoTL0"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 913,
    "path": "../public/assets/biz.3k-DeozhDAF.js"
  },
  "/assets/attendance-CZqLE0X4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50ce-uqiYCFd11PAub1DU3W6yFsCmp84"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 20686,
    "path": "../public/assets/attendance-CZqLE0X4.js"
  },
  "/assets/biz.3k-area-bIReWIqk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4df-T/gFcROArwcmKAs0GtVkBgh6tgw"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 1247,
    "path": "../public/assets/biz.3k-area-bIReWIqk.js"
  },
  "/assets/biz.approvals-vy_uAJU5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5be6-GAjiBtgiD6BaDgVdfnmMwVSri5Y"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 23526,
    "path": "../public/assets/biz.approvals-vy_uAJU5.js"
  },
  "/assets/biz.goals-DwzqsdFo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91e3-EtW3NBHC7LVJC8rNTlJ9IHRbEUA"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 37347,
    "path": "../public/assets/biz.goals-DwzqsdFo.js"
  },
  "/assets/biz.index-CqfKEZY8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e70e-XAR6LIcfNe2fdWjjbo19F2QVW84"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 59150,
    "path": "../public/assets/biz.index-CqfKEZY8.js"
  },
  "/assets/biz.crm-BS7fXdGQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4cf6e-4qgBh/wVHtigTCk4B1PX2tw+IbU"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 315246,
    "path": "../public/assets/biz.crm-BS7fXdGQ.js"
  },
  "/assets/biz.plans-Cz1ccGu0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6d7-lA1Fr73sgrynmlRIns5/64zQmCY"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 1751,
    "path": "../public/assets/biz.plans-Cz1ccGu0.js"
  },
  "/assets/biz.products-EslVBPyW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"25f-mVQIOqnWBoLkWK0qEYasdJQ/ARc"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 607,
    "path": "../public/assets/biz.products-EslVBPyW.js"
  },
  "/assets/biz.settings-a8rEetP8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7c01-0O8MmI/F4IZ0Ud2wCudUbhVn5Ds"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 31745,
    "path": "../public/assets/biz.settings-a8rEetP8.js"
  },
  "/assets/biz.reports-XIScscdQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4459-gihuG+0qzbbw2wdTTC48dPQM/og"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 17497,
    "path": "../public/assets/biz.reports-XIScscdQ.js"
  },
  "/assets/biz.sale-work-C2Pvy8Cl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30a8-H/yeTue60HEloo0Av3LBPMxWlNc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 12456,
    "path": "../public/assets/biz.sale-work-C2Pvy8Cl.js"
  },
  "/assets/brands._id-Bo6oi47j.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"af-g3Ig/h9kKuMJyY2KFIoj4aN0LkI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 175,
    "path": "../public/assets/brands._id-Bo6oi47j.js"
  },
  "/assets/book-open-Cd5C-Z8r.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"118-Bx6MfyIFFuqkMhlQ7msRIiP8VxM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 280,
    "path": "../public/assets/book-open-Cd5C-Z8r.js"
  },
  "/assets/brands._id-Cwel5HGf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5d27-Ch5qt7kVrYefRXMOXIx0xV0wIqQ"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 23847,
    "path": "../public/assets/brands._id-Cwel5HGf.js"
  },
  "/assets/brands.index-D08PJER3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cdd-6rKT/+eLzDls0HoSxW+w/Z+7O0k"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 7389,
    "path": "../public/assets/brands.index-D08PJER3.js"
  },
  "/assets/calendar-clock-BpGOzFmT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"17b-q+uJrQKcx1yBdPYAAsPnDJNziRM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 379,
    "path": "../public/assets/calendar-clock-BpGOzFmT.js"
  },
  "/assets/chart-gWdBrCqq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115d-PwnXo1Mp3WHGSpAHmOiEehKiAL0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 4445,
    "path": "../public/assets/chart-gWdBrCqq.js"
  },
  "/assets/chevron-left-D0EsAU94.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"83-gYeS3zepnwuguA5GXZMfNLhbZxo"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 131,
    "path": "../public/assets/chevron-left-D0EsAU94.js"
  },
  "/assets/chevron-up-Ce6kq0OO.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"81-nEgq/x2rrAzAnnrzRY87Jqzxu2g"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 129,
    "path": "../public/assets/chevron-up-Ce6kq0OO.js"
  },
  "/assets/chinh-sach-bao-mat-Bqnj4N9f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11cd-xe5tUMA0ZuwECUu3X+lepUukyQ4"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 4557,
    "path": "../public/assets/chinh-sach-bao-mat-Bqnj4N9f.js"
  },
  "/assets/circle-alert-XNrxQzd7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fb-34ZVK+rt/lrKODgwLFmVcLx/Ni4"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 251,
    "path": "../public/assets/circle-alert-XNrxQzd7.js"
  },
  "/assets/circle-check-mz1LODo8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b3-jBbgmx7AYwUDOcf6/wDpMgmO5xw"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 179,
    "path": "../public/assets/circle-check-mz1LODo8.js"
  },
  "/assets/clock-3-CfSOflck.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-yxPCM+pXu/W5ZiteodStuTRdaoI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 170,
    "path": "../public/assets/clock-3-CfSOflck.js"
  },
  "/assets/clock-Cv8oz4f5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-px0OdVA4q8Rk9EFX8tq33bFVpEk"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 170,
    "path": "../public/assets/clock-Cv8oz4f5.js"
  },
  "/assets/command-zYWEUS-D.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3756-1DBN4yFToNZW17QyeeZQb876NDA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 14166,
    "path": "../public/assets/command-zYWEUS-D.js"
  },
  "/assets/community-k-bM0XC9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b4f-RWxo41Qsb9/xGRvkYsu2gH7ivG4"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 2895,
    "path": "../public/assets/community-k-bM0XC9.js"
  },
  "/assets/copy-C1p868A7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ed-5Dp6m0Nxk8p4EqZIkCuVeYg4UjU"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 237,
    "path": "../public/assets/copy-C1p868A7.js"
  },
  "/assets/database--TwIkoyP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f4-64egQbQqsSlZKX7nbA812dTB1lk"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 244,
    "path": "../public/assets/database--TwIkoyP.js"
  },
  "/assets/deadline-DO2_x4NT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a58-EGEiEYqmVQoYw21y9K+o1B5znZE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2648,
    "path": "../public/assets/deadline-DO2_x4NT.js"
  },
  "/assets/deep-link-Cip1Q8Ki.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"14b-KMM6nhWPx5ijG/CVyRki4IgX0f0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 331,
    "path": "../public/assets/deep-link-Cip1Q8Ki.js"
  },
  "/assets/design-CSyAtAzQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b10-jJd9J8Cw5EpXBSJVkOFNLg+GvR4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2832,
    "path": "../public/assets/design-CSyAtAzQ.js"
  },
  "/assets/design.marketing-EKaWL11C.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"47a-2unPZHdqX9uucnsZGcsKTpH8PZU"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1146,
    "path": "../public/assets/design.marketing-EKaWL11C.js"
  },
  "/assets/design.mockups-CrgG5z2U.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"476-p/5JHM5TeLoA3rYQRJQM8XzIo68"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1142,
    "path": "../public/assets/design.mockups-CrgG5z2U.js"
  },
  "/assets/design.reports-cFwdV6mG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"470-VuiL37aWIvl8qDfhFY+iW2VEbIY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1136,
    "path": "../public/assets/design.reports-cFwdV6mG.js"
  },
  "/assets/design.photo-arKwNN7D.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"46f-9xoorCtDfIQwuMbWq7HTzTvNCxI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1135,
    "path": "../public/assets/design.photo-arKwNN7D.js"
  },
  "/assets/distribution.3k-Ch_VPj45.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4f5-7zCjDUv7J4x0XhWzKl1nk4/ZXSw"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1269,
    "path": "../public/assets/distribution.3k-Ch_VPj45.js"
  },
  "/assets/distribution.plans-BaIiUhmn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31e-Ef9c8wQZmQWgp47RH2g0txaPJQg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 798,
    "path": "../public/assets/distribution.plans-BaIiUhmn.js"
  },
  "/assets/documentQueries-9WWbHWkc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d63-vEgcJgS0yz3Rp5WbzB/xneBdUQQ"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 3427,
    "path": "../public/assets/documentQueries-9WWbHWkc.js"
  },
  "/assets/documents-D653ogvf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13de-ia/BJDVfDp7tfeGsG5GUTbtOhrI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 5086,
    "path": "../public/assets/documents-D653ogvf.js"
  },
  "/assets/download-BoaK_8RU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e9-wo2p2sV3ZfXwrkG2+XMI0Eg0Rwo"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 233,
    "path": "../public/assets/download-BoaK_8RU.js"
  },
  "/assets/ellipsis-BAHZLJyG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e3-OWq5uuD1cIVwdkxdKUMv8hVhNwA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 227,
    "path": "../public/assets/ellipsis-BAHZLJyG.js"
  },
  "/assets/external-link-C2N_qGE1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fc-r8teaL+75gYPQefA/lcFnQQAsFI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 252,
    "path": "../public/assets/external-link-C2N_qGE1.js"
  },
  "/assets/file-check-corner-DEi9ZYWT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13c-/f6EjgMCnuNDUFWyhBUpj9xODxA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 316,
    "path": "../public/assets/file-check-corner-DEi9ZYWT.js"
  },
  "/assets/file-plus-corner-B53gS3Dm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"15e-FUn69WQ5a1nIqPA+c9iCNhPlauE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 350,
    "path": "../public/assets/file-plus-corner-B53gS3Dm.js"
  },
  "/assets/finance.advance-Drl89XuI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-f3FyUOu/dOjariAbxHPzqfIs6+E"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 458,
    "path": "../public/assets/finance.advance-Drl89XuI.js"
  },
  "/assets/finance.incoming._id-BbeWlQzD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"348c-28RLcQeT9VCWtUv2TmDTwgWXTBM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 13452,
    "path": "../public/assets/finance.incoming._id-BbeWlQzD.js"
  },
  "/assets/finance.incoming.index-Bja-JV6P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"827c-powiZiirzP30nah1erOH6ZPALc8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 33404,
    "path": "../public/assets/finance.incoming.index-Bja-JV6P.js"
  },
  "/assets/finance.payment-D1cpdvUY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-j70h3hqL5b7kfJNqlSaI4erNstc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 458,
    "path": "../public/assets/finance.payment-D1cpdvUY.js"
  },
  "/assets/finance.salary-9BMjXFf1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d1-Fr+MRhD7xNZVCq68xejTSPsQfxg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 465,
    "path": "../public/assets/finance.salary-9BMjXFf1.js"
  },
  "/assets/goals-Cxc9Pzof.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76e-B9chPDXvfYrfY8R97k++oIqmGvY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1902,
    "path": "../public/assets/goals-Cxc9Pzof.js"
  },
  "/assets/history-b9n-W8Bc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ee-Qzps/wZZu0SIWTAtmCep6ppWYJ4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 238,
    "path": "../public/assets/history-b9n-W8Bc.js"
  },
  "/assets/hooks-ygKkW4Pr.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"135-aVfCGR5YizOogssxRObb/R2ZD+k"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 309,
    "path": "../public/assets/hooks-ygKkW4Pr.js"
  },
  "/assets/image-plus-haWhETQX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"16c-s3Xx9lZ8fTKAd4TQvQuPriAL2Wg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 364,
    "path": "../public/assets/image-plus-haWhETQX.js"
  },
  "/assets/image-Bm58T107.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10e-qeELJB0NsEwIeqGPRERYktnMYn4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 270,
    "path": "../public/assets/image-Bm58T107.js"
  },
  "/assets/inbox-BMtmrlf0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11f-hn18tpNQbBqGvd1Y0+Dg+ysqVkU"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 287,
    "path": "../public/assets/inbox-BMtmrlf0.js"
  },
  "/assets/inbox-FjGlGgdv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6058-7ewwTNfYAiIdBvsM6BrSKZlOGJQ"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 24664,
    "path": "../public/assets/inbox-FjGlGgdv.js"
  },
  "/assets/index-b3nrHY7c.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"87d-spBkLdZwmSrE0ElYXgPT0pv/lvo"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2173,
    "path": "../public/assets/index-b3nrHY7c.js"
  },
  "/assets/info-jqlmJSg8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cd-/BW/Apq4LLo8cHFpylecYtzQcRQ"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 205,
    "path": "../public/assets/info-jqlmJSg8.js"
  },
  "/assets/index-TNGtf9b7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"37da-Y343q/ghKN5fPHjMO4nSE4A10zM"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 14298,
    "path": "../public/assets/index-TNGtf9b7.js"
  },
  "/assets/k3-center-i-F_N5K-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ec-cvbE1QsVXJeUDa7prRuqIpwD81g"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 1260,
    "path": "../public/assets/k3-center-i-F_N5K-.js"
  },
  "/assets/k3_.unit._unit-Uptsj3zo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"508-xD7GYxisMrfBdp4LaxSEvO2wfyY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1288,
    "path": "../public/assets/k3_.unit._unit-Uptsj3zo.js"
  },
  "/assets/key-round-CWg36QaG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"164-PLaq12J/DA+UyDzV4fnFG4L782s"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 356,
    "path": "../public/assets/key-round-CWg36QaG.js"
  },
  "/assets/leave-B6ScAzZ9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8356-9NJ9W1P+Yv305LVR7U9Wl2cN6mk"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 33622,
    "path": "../public/assets/leave-B6ScAzZ9.js"
  },
  "/assets/link-2-VPMaxlik.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-3QAjPrOi+uCdHUqrrZD9xFqbcVg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 243,
    "path": "../public/assets/link-2-VPMaxlik.js"
  },
  "/assets/link-DniKL7jh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"101-l34xGFbeXZfQrMwQhQ+PZCb0lAw"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 257,
    "path": "../public/assets/link-DniKL7jh.js"
  },
  "/assets/loader-circle-BBWwPYZm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91-RVMtnlNZB88uuMB6FLg3CZjnmhI"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 145,
    "path": "../public/assets/loader-circle-BBWwPYZm.js"
  },
  "/assets/local.index-B-qcb_jw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"18cb-039iAtzddZ4efG2exK4Rh5EHJgE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 6347,
    "path": "../public/assets/local.index-B-qcb_jw.js"
  },
  "/assets/local._id-CZ6ANUX2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aee-Pv80CeM3ZH0R8mQaRM5a9DC9c14"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 10990,
    "path": "../public/assets/local._id-CZ6ANUX2.js"
  },
  "/assets/lock-DB7SA1k0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cf-vECD5ivmqQ6iwkyCbMXIQmSQAvs"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 207,
    "path": "../public/assets/lock-DB7SA1k0.js"
  },
  "/assets/lock-keyhole-Ci59s3si.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"100-nM/fswbgZq5Z1v3CAJy78tRMemo"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 256,
    "path": "../public/assets/lock-keyhole-Ci59s3si.js"
  },
  "/assets/logic-CRLOGxw8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c01-xyhvppXbcjB9+GVWIlhiYWJhSSM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 3073,
    "path": "../public/assets/logic-CRLOGxw8.js"
  },
  "/assets/logic-DEhFltkP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2846-3tfZs49peDo+LOngnYTlVKcj6Co"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 10310,
    "path": "../public/assets/logic-DEhFltkP.js"
  },
  "/assets/logic-DNYQj3ac.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cc0-I9EzD6QWLkJH4stbdIXq9fN5kj4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 3264,
    "path": "../public/assets/logic-DNYQj3ac.js"
  },
  "/assets/logic-DiXIldFn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3718-TsG2To3k0Qv4Thh0BCgAbeVMO3s"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 14104,
    "path": "../public/assets/logic-DiXIldFn.js"
  },
  "/assets/login-TAWEucFU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cf4-7o03uAUx9EtKZ910blBELjNs7mQ"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 7412,
    "path": "../public/assets/login-TAWEucFU.js"
  },
  "/assets/marketing.3k-DnFPap3j.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50b-wlKA/E5GLkkb0sReH4YLAdrm4dY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1291,
    "path": "../public/assets/marketing.3k-DnFPap3j.js"
  },
  "/assets/marketing.plans-WnF0vw1h.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31c-WVHlEbFQ862Qhiqnxi29n8URQ08"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 796,
    "path": "../public/assets/marketing.plans-WnF0vw1h.js"
  },
  "/assets/marketingSpecialties-CmE9xKNy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26d-bmVKtFj66ymSKxjYGqXjW9ZpD+M"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 621,
    "path": "../public/assets/marketingSpecialties-CmE9xKNy.js"
  },
  "/assets/message-circle-YZc3OwAp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52b-1GNcleKFfT+CiYWr67i6vjTjENI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1323,
    "path": "../public/assets/message-circle-YZc3OwAp.js"
  },
  "/assets/minus-DtdVoEpZ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76-vwW1JnM7xP6A1XJXEKYpLcZ6iU0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 118,
    "path": "../public/assets/minus-DtdVoEpZ.js"
  },
  "/assets/index-A_sSSU4Y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f97f2-FcEzWsw/nFdeiTfnUlXAugNtQ2A"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1021938,
    "path": "../public/assets/index-A_sSSU4Y.js"
  },
  "/assets/model-DITT3R7P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"810-c/9bX6G0ogpaCeCOb6Ehqa9jRMU"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2064,
    "path": "../public/assets/model-DITT3R7P.js"
  },
  "/assets/network-C_z56z5B.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"181-epEasrN1KkCfnlU4wkz8bCDqO04"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 385,
    "path": "../public/assets/network-C_z56z5B.js"
  },
  "/assets/okr-DG6qVgjx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d7d9-EN5N6T7/ort2WxWbHvuUxM5lMYM"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 55257,
    "path": "../public/assets/okr-DG6qVgjx.js"
  },
  "/assets/okrs-DAkaq9AP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1e3-WbcO1yotofbcgnNxbXkbD4BQKZ0"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 483,
    "path": "../public/assets/okrs-DAkaq9AP.js"
  },
  "/assets/operations_.3k-accounting-C3XP8h11.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fa-U8+Es/F8qnOTIVsREhBboEx8Tjc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1274,
    "path": "../public/assets/operations_.3k-accounting-C3XP8h11.js"
  },
  "/assets/operations_.3k-fc2-xGDv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fb-zQMXpB4sfZPseImqNA33A5cwN7s"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1275,
    "path": "../public/assets/operations_.3k-fc2-xGDv.js"
  },
  "/assets/operations_.3k-hr-ChkeF0Cw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"509-4ebsFnXfboCl1QWFHLnN7mHZmss"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1289,
    "path": "../public/assets/operations_.3k-hr-ChkeF0Cw.js"
  },
  "/assets/order-quotes._id-C2XE-njp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6eed-i+lXGzI228injPtkCWDvwsF4W0I"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 28397,
    "path": "../public/assets/order-quotes._id-C2XE-njp.js"
  },
  "/assets/order-quotes.index-CdDjHwrL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4a51-7oj0VuMGfnAapt1MdSlXN5Yxfxs"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 19025,
    "path": "../public/assets/order-quotes.index-CdDjHwrL.js"
  },
  "/assets/order-quotes.new-CulTSSSP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"63b0-VMvlFgsh8SkPQ4QAy1PE1I720a8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 25520,
    "path": "../public/assets/order-quotes.new-CulTSSSP.js"
  },
  "/assets/order-quotes.report-BJsWTrBz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8dfb-0WfmlieVElj1uJ1B7yJeygzLWWs"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 36347,
    "path": "../public/assets/order-quotes.report-BJsWTrBz.js"
  },
  "/assets/order-tracking._id-C-X7JCfh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"75fa-PGB3w80MVKdqM0J+r2ZZR1IcbRM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 30202,
    "path": "../public/assets/order-tracking._id-C-X7JCfh.js"
  },
  "/assets/order-tracking.index-CTrDYnzz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"531d-mdunsNodQj8V0LSbZnoGnLkSCj8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 21277,
    "path": "../public/assets/order-tracking.index-CTrDYnzz.js"
  },
  "/assets/orders-Y6T_2Udv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ce-YuQlkxPTFxUrjRT4moiIYnVoiGk"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 1230,
    "path": "../public/assets/orders-Y6T_2Udv.js"
  },
  "/assets/organization-B1zv3K_V.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"662-mXn/h6NM5wAp7RSWP4t7isqsRgY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1634,
    "path": "../public/assets/organization-B1zv3K_V.js"
  },
  "/assets/organization-BIqHMinX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a46e-9vnhdA21U8IunFdvrJQldDraqCQ"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 42094,
    "path": "../public/assets/organization-BIqHMinX.js"
  },
  "/assets/paperclip-DqmCaSaG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ea-E3C8k2tJqbcPObf6zh+/0xRqeZE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 234,
    "path": "../public/assets/paperclip-DqmCaSaG.js"
  },
  "/assets/pencil-BIowNOPX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115-eBNRc2lwudovUezfN57VJN7FHwM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 277,
    "path": "../public/assets/pencil-BIowNOPX.js"
  },
  "/assets/pencil-line-CzZ7aGay.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13f-8xhQ9mnjq3PDMhkOzJ2EpuNuTiM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 319,
    "path": "../public/assets/pencil-line-CzZ7aGay.js"
  },
  "/assets/pending-BeKHrVcC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94e-DCZiZZ4PcYjipYTTb9kUuFK/52Y"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 2382,
    "path": "../public/assets/pending-BeKHrVcC.js"
  },
  "/assets/percent-DKDmxLlc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-gVEpg7mz44UmfsTHnjfayhUr8ho"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 243,
    "path": "../public/assets/percent-DKDmxLlc.js"
  },
  "/assets/phone-Dzg7xS6x.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"143-+v1HEEZo+6D+ThlzA5Xay/882ew"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 323,
    "path": "../public/assets/phone-Dzg7xS6x.js"
  },
  "/assets/play-BYYtSyW6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"bf-CehUJo/PrRDJrhVptDj/Rqe+jG0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 191,
    "path": "../public/assets/play-BYYtSyW6.js"
  },
  "/assets/plus-ImP9So3o.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9a-qyOL+ysVfTJfA4rlYUuXOXculac"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 154,
    "path": "../public/assets/plus-ImP9So3o.js"
  },
  "/assets/procurement_.suppliers-BZGiyPJ-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8536-xWvDUJnMhuQ0PZ0xIrx7ZekfooE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 34102,
    "path": "../public/assets/procurement_.suppliers-BZGiyPJ-.js"
  },
  "/assets/queries-DklosnSC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a03-6ydox4FbZmTWoGHvBOPUDinEdCc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2563,
    "path": "../public/assets/queries-DklosnSC.js"
  },
  "/assets/profile-RSbdzDpK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2a46-81cH5h8C1vRZb9kRK/5IF/WsNME"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 10822,
    "path": "../public/assets/profile-RSbdzDpK.js"
  },
  "/assets/refresh-cw-DrprkfUE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"142-ST7aS6gnvX1DoOs5SFzfJwBKn+4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 322,
    "path": "../public/assets/refresh-cw-DrprkfUE.js"
  },
  "/assets/register-B6EYVJK1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11a2-Rejr60iyPRlOp5Jz9yXaaiJNrGk"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 4514,
    "path": "../public/assets/register-B6EYVJK1.js"
  },
  "/assets/reset-password-DKOZ_onr.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f95-139RODQiE+GxkZTbT6Q3C2Gjew0"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 3989,
    "path": "../public/assets/reset-password-DKOZ_onr.js"
  },
  "/assets/rotate-ccw-H_cizOfi.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c9-GOAvq4rCOJfbjn6tqkrI3cnBy7s"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 201,
    "path": "../public/assets/rotate-ccw-H_cizOfi.js"
  },
  "/assets/rollingQueries-_KWqfK3t.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9ec-EDfSXFq0up61yjW2at3hitIITYk"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 2540,
    "path": "../public/assets/rollingQueries-_KWqfK3t.js"
  },
  "/assets/rotate-cw-n68et0g_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca-7PC8qZ7upy6gBAtsb/3lcyJ6CUI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 202,
    "path": "../public/assets/rotate-cw-n68et0g_.js"
  },
  "/assets/sao.admin-CKTdJacG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b9-o1h2nCqrKVKz2FjtOfasrEpiPUA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 441,
    "path": "../public/assets/sao.admin-CKTdJacG.js"
  },
  "/assets/sao.earn-HKVpS7Q1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-D2tt9dHWZUIPTHOZHM/amwYRcuM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 440,
    "path": "../public/assets/sao.earn-HKVpS7Q1.js"
  },
  "/assets/sao.leaderboard-CwfHWSXv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1afc-21mPR1U0ydIM7KKplV2ZWD4BqvE"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 6908,
    "path": "../public/assets/sao.leaderboard-CwfHWSXv.js"
  },
  "/assets/sao.index-BDL1T_HL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ba-hQNLy9EZpcS9m/XIiTFjpjr984k"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 442,
    "path": "../public/assets/sao.index-BDL1T_HL.js"
  },
  "/assets/sao.shop-BALpx4mY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-6W14giKl15ao3mx0geRsKp89aZs"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 440,
    "path": "../public/assets/sao.shop-BALpx4mY.js"
  },
  "/assets/select-DlH3xMEm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"56b7-Q6yuyK38v1Dgfi19f5rIDzf998s"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 22199,
    "path": "../public/assets/select-DlH3xMEm.js"
  },
  "/assets/send-DydK-qTS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123-8WaPXclv4y/WxcGr1HxwG+NbI7s"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 291,
    "path": "../public/assets/send-DydK-qTS.js"
  },
  "/assets/settings-2-ZbCIEjHe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fd-hfEYOVzJqeD5FtpmApiDupaG0/4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 253,
    "path": "../public/assets/settings-2-ZbCIEjHe.js"
  },
  "/assets/settings-DAjZeHb1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"db09-tzRIyOKPFR9/U6GMHtLfTmpnI/M"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 56073,
    "path": "../public/assets/settings-DAjZeHb1.js"
  },
  "/assets/shield-alert-BccC4UCf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"162-dFmXnJpJANWccF7ySbTFUi3MJY0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 354,
    "path": "../public/assets/shield-alert-BccC4UCf.js"
  },
  "/assets/shield-check-D1emJZzs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141-cU+ZiMV6oKFxHeyVRW6xWPHWEpc"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 321,
    "path": "../public/assets/shield-check-D1emJZzs.js"
  },
  "/assets/showroom-3jTrNkeX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"183a-XK+cEwv+Iuu1M29evDYFY6za8G4"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 6202,
    "path": "../public/assets/showroom-3jTrNkeX.js"
  },
  "/assets/showroom_.3k-C7rZxrxz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4e2-fW8khHLLgakFlBN+x7B0tySXWvA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1250,
    "path": "../public/assets/showroom_.3k-C7rZxrxz.js"
  },
  "/assets/showroom_.plans-CgSWdyNV.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"312-X814418gXBeakI6S9L4/JGRFiz8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 786,
    "path": "../public/assets/showroom_.plans-CgSWdyNV.js"
  },
  "/assets/showroom_.shifts-DK3AOSGl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b07-YJAoJwTy1qUnpyPhEnuLKlDJRAY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 31495,
    "path": "../public/assets/showroom_.shifts-DK3AOSGl.js"
  },
  "/assets/showroom_.suppliers-DtqBFgK5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"29-crG9x4dYeQi7xsfEfaRvCOejUcg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 41,
    "path": "../public/assets/showroom_.suppliers-DtqBFgK5.js"
  },
  "/assets/signal-Bz2RX6S1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10d-leuW3LNSbJcjqlSDG3YNNDcja04"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 269,
    "path": "../public/assets/signal-Bz2RX6S1.js"
  },
  "/assets/signals.index-zkJtpnL9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"359-NW2tMzh6ok+TAqKBIyn3fA9cZXI"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 857,
    "path": "../public/assets/signals.index-zkJtpnL9.js"
  },
  "/assets/signals.report-WUt7FxbH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"dc8e-bVXt2vVith/YKfZ0YyXZazucEWM"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 56462,
    "path": "../public/assets/signals.report-WUt7FxbH.js"
  },
  "/assets/social._id-BwwqLrj3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52ca-NyfHm9qm6h1KuzTbSwD/Sdt6KDc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 21194,
    "path": "../public/assets/social._id-BwwqLrj3.js"
  },
  "/assets/skeleton-C9P3xkLw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b1-2mN6YmnQ3v+Qqu3gLJxuKRW0xkg"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 177,
    "path": "../public/assets/skeleton-C9P3xkLw.js"
  },
  "/assets/social.index-D6wn4g-E.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"24ec-EaXrrEQZ83dmaM+sk360BB1s/Sc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 9452,
    "path": "../public/assets/social.index-D6wn4g-E.js"
  },
  "/assets/states-D4afSZ3f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"196c-V9/VQglvB2uYaw/p2c4lTYhUnhY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 6508,
    "path": "../public/assets/states-D4afSZ3f.js"
  },
  "/assets/table-BSBUSUUS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d2-UtydDVmRftG6PpXhyciteKpzr9I"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 466,
    "path": "../public/assets/table-BSBUSUUS.js"
  },
  "/assets/styles-CV3pp-lq.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"35668-756TIfLTNmyMEcQZaoYGt8lYdEY"',
    "mtime": "2026-12-07T07:48:07.991Z",
    "size": 218728,
    "path": "../public/assets/styles-CV3pp-lq.css"
  },
  "/assets/table-CUHD69Tv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62c-LTupN4vOfOVrXT4svKOoC78JFds"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 1580,
    "path": "../public/assets/table-CUHD69Tv.js"
  },
  "/assets/tabs-NJtc5h5B.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca1-B2y2CU9g3TwX2CXqVtUgDBL4br4"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 3233,
    "path": "../public/assets/tabs-NJtc5h5B.js"
  },
  "/assets/textarea-Damql6ck.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c7-GO+M756HTOtEVkTrztlStqhS//s"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 455,
    "path": "../public/assets/textarea-Damql6ck.js"
  },
  "/assets/timer-C2bPWV7E.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ef-FLjTEFd/1h91KnVtMfqy1FHuaqc"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 239,
    "path": "../public/assets/timer-C2bPWV7E.js"
  },
  "/assets/trash-2-DslJTQ0L.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"149-79LUSvIldr9eSK8shG7afFe94bY"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 329,
    "path": "../public/assets/trash-2-DslJTQ0L.js"
  },
  "/assets/trending-up-xnufw3-Z.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b0-wCAaoEWtaK5ys86pjExzeFXO84I"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 176,
    "path": "../public/assets/trending-up-xnufw3-Z.js"
  },
  "/assets/triangle-alert-BXMyaY2J.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10a-zYviUG/RjmS7eP8yw9YYORAtpKo"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 266,
    "path": "../public/assets/triangle-alert-BXMyaY2J.js"
  },
  "/assets/types-DhkhfAIe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"170-myihNqV4A5r7RLorhogqZw5C7ok"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 368,
    "path": "../public/assets/types-DhkhfAIe.js"
  },
  "/assets/types-D7FysIDo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cefc-cTqwq67EB0tsjXpoTn+q0+xDJ0I"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 52988,
    "path": "../public/assets/types-D7FysIDo.js"
  },
  "/assets/undo-2-DJbZCity.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d1-rDtz/hiItFlBaOPUKwU2iUzQzH0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 209,
    "path": "../public/assets/undo-2-DJbZCity.js"
  },
  "/assets/useRecordContext-BFQDteu0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c2-LEnLng9lgmVcdgcjELbS1xsfogA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 450,
    "path": "../public/assets/useRecordContext-BFQDteu0.js"
  },
  "/assets/user-plus-Ccnn4zsK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"137-bppKcZsHMFNqU2sJevwwADjskTg"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 311,
    "path": "../public/assets/user-plus-Ccnn4zsK.js"
  },
  "/assets/user-round-CIFgGupP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b7-EcB99VHmxZeyy2hSCubUWZVgTR8"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 183,
    "path": "../public/assets/user-round-CIFgGupP.js"
  },
  "/assets/videos-z1nSomWm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7e4f-0ADcfkK+a6iBQBX8gJlkEnWn8h8"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 32335,
    "path": "../public/assets/videos-z1nSomWm.js"
  },
  "/assets/web-chat-D8A3pxOz.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"492f-faJsiAMfrekp8X/DaUU2jH/LXMM"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 18735,
    "path": "../public/assets/web-chat-D8A3pxOz.css"
  },
  "/assets/web-chat-DMcg8f3-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6289-m/cXMuAvEIZdmjG0flGh6mpSnSI"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 25225,
    "path": "../public/assets/web-chat-DMcg8f3-.js"
  },
  "/assets/web-contents-DOz_qKGT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3d2d-VBf7gp8xpAPNNRUM13QlF3yjhGk"',
    "mtime": "2026-12-07T07:48:08.005Z",
    "size": 15661,
    "path": "../public/assets/web-contents-DOz_qKGT.js"
  },
  "/assets/websites.index-DYOHdgR9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ec0-HfKEq9T9M3DLm8bn+6hXG86j5hA"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 11968,
    "path": "../public/assets/websites.index-DYOHdgR9.js"
  },
  "/assets/websites._id-CH0G9TBi.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2372a-2A9Iue61+ycef2HzNIkCHxAKSZ0"',
    "mtime": "2026-12-07T07:48:08.006Z",
    "size": 145194,
    "path": "../public/assets/websites._id-CH0G9TBi.js"
  },
  "/assets/xlsx-CNerDvZX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"68c87-iYcdqLSg6nl18J6BABJp3meqVNI"',
    "mtime": "2026-12-07T07:48:08.006Z",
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
