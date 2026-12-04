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
    "mtime": "2026-12-04T14:26:35.505Z",
    "size": 32154,
    "path": "../public/favicon.ico"
  },
  "/icon-192.png": {
    "type": "image/png",
    "etag": '"36b4-YWcDOSbaLkUhiVoCrebY+LQ8qVE"',
    "mtime": "2026-12-04T14:26:35.507Z",
    "size": 14004,
    "path": "../public/icon-192.png"
  },
  "/icon-512.png": {
    "type": "image/png",
    "etag": '"d90d-UP4IyUkRtC/OyUZa3DaU9rnV0Cs"',
    "mtime": "2026-12-04T14:26:35.505Z",
    "size": 55565,
    "path": "../public/icon-512.png"
  },
  "/manifest.webmanifest": {
    "type": "application/manifest+json",
    "etag": '"156-YQazqEnYO2sweEgBE5bi4FFdSEc"',
    "mtime": "2026-12-04T14:26:35.540Z",
    "size": 342,
    "path": "../public/manifest.webmanifest"
  },
  "/push-sw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d8-W2lClFmR2t00ZIo7niFiQyWSNJY"',
    "mtime": "2026-12-04T14:26:35.540Z",
    "size": 1240,
    "path": "../public/push-sw.js"
  },
  "/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html": {
    "type": "text/html; charset=utf-8",
    "etag": '"e9-0msWlQLZoGsdVHn5aYRcZwE/oDw"',
    "mtime": "2026-12-04T14:26:35.540Z",
    "size": 233,
    "path": "../public/zalo_verifierFFcN8jha9pKHv94EsCa53Y_FjYt3kMrpE34r.html"
  },
  "/assets/AccountsSettings-_QqLUHuT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7272-bVqd7TgE6zqwLnZRjqH24LOLySk"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 29298,
    "path": "../public/assets/AccountsSettings-_QqLUHuT.js"
  },
  "/assets/AppointmentPermissionSummary-Q45VvQKV.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d2b-GfwfTsoAkD1/JVmuu5lW8tM5SG8"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 3371,
    "path": "../public/assets/AppointmentPermissionSummary-Q45VvQKV.js"
  },
  "/assets/BarChart-CVq6Hxvq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c3bf-ZtLz136wILIoG82c46i26ctEbbA"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 377791,
    "path": "../public/assets/BarChart-CVq6Hxvq.js"
  },
  "/assets/BizDeadlineEditor-jHyRgXC8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30aa-SlGz14eGkNT7SbioPDeVOzX4r/M"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 12458,
    "path": "../public/assets/BizDeadlineEditor-jHyRgXC8.js"
  },
  "/downloads/suviet-base-chat.zip": {
    "type": "application/zip",
    "etag": '"6447-MR8R00/QgOzd9R1tnW9YjAMz1cs"',
    "mtime": "2026-12-04T14:26:35.505Z",
    "size": 25671,
    "path": "../public/downloads/suviet-base-chat.zip"
  },
  "/assets/Biz3K-B-nxoAfk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"28317-jYKIU3oMy6DfLmih6M1QfMrgau8"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 164631,
    "path": "../public/assets/Biz3K-B-nxoAfk.js"
  },
  "/assets/BizLateRequest-C3OMjlF5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f16-fOnQNBeYJHsqpxr+b+mnTCUFgFk"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 3862,
    "path": "../public/assets/BizLateRequest-C3OMjlF5.js"
  },
  "/assets/BizDocuments-7DP1FHHc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d020-ReEgVINOC0htxATlRYJx68gJnsw"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 53280,
    "path": "../public/assets/BizDocuments-7DP1FHHc.js"
  },
  "/assets/CartesianGrid-xaonFXQd.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1a70-EodUhElfv7XwGtFGs6nGydKDd50"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 6768,
    "path": "../public/assets/CartesianGrid-xaonFXQd.js"
  },
  "/assets/CenterPlans-CmzHG988.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"352a-4JynkIr3EnZszmETjsmFOVgDPgg"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 13610,
    "path": "../public/assets/CenterPlans-CmzHG988.js"
  },
  "/assets/ChangePasswordForm-BoFGHeMu.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"844-EyOWDk+IdjaSvHFPQpYs1+dah/k"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 2116,
    "path": "../public/assets/ChangePasswordForm-BoFGHeMu.js"
  },
  "/assets/ChatPanel-D2cGHq3n.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4d39-GIiEL4hUbCx6lnAlWrxeypoh7bY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 19769,
    "path": "../public/assets/ChatPanel-D2cGHq3n.js"
  },
  "/assets/ChipiAssistant-CGW9g2Ez.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5fee-XjSwoIUD2qIazIt1R20GX77wJ+8"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 24558,
    "path": "../public/assets/ChipiAssistant-CGW9g2Ez.js"
  },
  "/assets/Common-ppo7p8Bm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62f-DPG/xFL9BlbtmnCZATA88LuMs5w"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1583,
    "path": "../public/assets/Common-ppo7p8Bm.js"
  },
  "/assets/CommunityFeed-Vg0srWxy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3fe4-m4gZRIm/lGjsxgEuUk8mAT5c+tI"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 16356,
    "path": "../public/assets/CommunityFeed-Vg0srWxy.js"
  },
  "/assets/ConfirmationDialog-BKIkqzH1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5c7-iJk3+LGRxpatFgUK6H16pv2GKMk"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 1479,
    "path": "../public/assets/ConfirmationDialog-BKIkqzH1.js"
  },
  "/assets/ContentDetail-D7MVSz1J.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"82a0-b0LGpOsv2CDYdeIMiwzUltG2riE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 33440,
    "path": "../public/assets/ContentDetail-D7MVSz1J.js"
  },
  "/assets/DesignAssigneePicker-CAbsZ4Pe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1027-G42hg6iJFsOa1QISviHgKQkVq0o"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 4135,
    "path": "../public/assets/DesignAssigneePicker-CAbsZ4Pe.js"
  },
  "/assets/ContentForm-CpbKFesS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4491-9dad2ifcPmPL9u9B8m38xgG82YI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 17553,
    "path": "../public/assets/ContentForm-CpbKFesS.js"
  },
  "/assets/DesignReviewerPicker-BDvrf6JA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94a-IZ4ayutZeUcmCUw62nUBwcduYn4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 2378,
    "path": "../public/assets/DesignReviewerPicker-BDvrf6JA.js"
  },
  "/assets/DesignWork-BEv0SUpP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"160cf-TN8q5KCf42hu+srYVMNv2VHNHM0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 90319,
    "path": "../public/assets/DesignWork-BEv0SUpP.js"
  },
  "/assets/FbLeadsSettings-BsAcFPv8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7662-4sdBxpSKI5qajLRChM3tnOjz6CA"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 30306,
    "path": "../public/assets/FbLeadsSettings-BsAcFPv8.js"
  },
  "/assets/FinanceRequests-pkvsQGYB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"114f3-SgqANUSu4oL1X1PIgUImcC7sZrQ"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 70899,
    "path": "../public/assets/FinanceRequests-pkvsQGYB.js"
  },
  "/assets/FunctionSettings-BpMLCuwV.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1370-qRCRBpsMPMqNKTmZ2YpP+KxER5c"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 4976,
    "path": "../public/assets/FunctionSettings-BpMLCuwV.js"
  },
  "/assets/JobTimes-DX949lhU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ead-Q242r5KSo2mpJzb6G0KGtifaa2g"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 11949,
    "path": "../public/assets/JobTimes-DX949lhU.js"
  },
  "/assets/K3CommonWorkspace-DcZSSUjf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"16ed3-ow7vVeY0RJUA3sWYxoeQpxJKHto"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 93907,
    "path": "../public/assets/K3CommonWorkspace-DcZSSUjf.js"
  },
  "/assets/LeaveReport-CG90xjOG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"453d-YLB9fmotCPhYkfwjuOSUhqSd/Jk"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 17725,
    "path": "../public/assets/LeaveReport-CG90xjOG.js"
  },
  "/assets/LeaveSettings-D7SlOJil.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b1f-vvclGJHDw/xzk9Re550fYzBw8Yc"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 31519,
    "path": "../public/assets/LeaveSettings-D7SlOJil.js"
  },
  "/assets/LineChart-DXb95afX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"106-9hNoXLgs/Hv0sEpk/vOhi8g1U4o"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 262,
    "path": "../public/assets/LineChart-DXb95afX.js"
  },
  "/assets/Line-F4bvTjDi.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ab1-+gCOhYJbWg+Tv8mRYKex8k6fTi4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 10929,
    "path": "../public/assets/Line-F4bvTjDi.js"
  },
  "/assets/ManualEntry-DaFUPach.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26f0-ULwEEw0XrTvlACp2apzeIQd0Ems"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 9968,
    "path": "../public/assets/ManualEntry-DaFUPach.js"
  },
  "/assets/OqCommon-D9ygRLVS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1f1c-R9qhE47BXEO/1Q+m6t69nxYKOKo"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 7964,
    "path": "../public/assets/OqCommon-D9ygRLVS.js"
  },
  "/assets/OrgChart-bS2TgG0e.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3c2b-kZyvwB6zwzo9Ss3NCwVDUJ2nF/8"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 15403,
    "path": "../public/assets/OrgChart-bS2TgG0e.js"
  },
  "/assets/OrgUnitDrawer-SVK9jfM5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"33e1-erS7B6n1juxbXMnAtkxC4qEP4+E"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 13281,
    "path": "../public/assets/OrgUnitDrawer-SVK9jfM5.js"
  },
  "/assets/OrganizationAppointment-C88msuS4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"176a-3hPQR/7MwoT8ymBRuU4En3bsO7M"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 5994,
    "path": "../public/assets/OrganizationAppointment-C88msuS4.js"
  },
  "/assets/OrganizationChange-dy1CtSrT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8fc-oyCg8et9OPHiG3AyILx3/9YtnCc"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 2300,
    "path": "../public/assets/OrganizationChange-dy1CtSrT.js"
  },
  "/assets/PermissionCleanup-D-Ss9IhD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2bf0-7TwnfjLGkUm6KRuLFZFartNioAU"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 11248,
    "path": "../public/assets/PermissionCleanup-D-Ss9IhD.js"
  },
  "/assets/PermissionGate-CTv5zF4G.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"410-VVs3Fg6lAhqQ9iXTSFX5iCK/sc8"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1040,
    "path": "../public/assets/PermissionGate-CTv5zF4G.js"
  },
  "/assets/PersonalPerformance-Bp8B_GGc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"354e-fYfCleflWDyM7MBGmCq6wD/cRgE"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 13646,
    "path": "../public/assets/PersonalPerformance-Bp8B_GGc.js"
  },
  "/assets/PieChart-BGpoXHB9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"657b-Y3bgIDgT2Ca9QYCL/Ru2cLSAAoE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 25979,
    "path": "../public/assets/PieChart-BGpoXHB9.js"
  },
  "/assets/RewardPopup-CzU6t06j.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b11-djFCVn4/z1XMN7NVu97s5U3n2ig"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 2833,
    "path": "../public/assets/RewardPopup-CzU6t06j.js"
  },
  "/assets/RoleCatalog-A8OyzIMY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4c92-XZqwM31fwOdAqTlguTjfmw3wmBg"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 19602,
    "path": "../public/assets/RoleCatalog-A8OyzIMY.js"
  },
  "/assets/SaoPages-COm_fUEM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5cd5-oEFTF5Fh64pf+GkPlNA54WejJbc"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 23765,
    "path": "../public/assets/SaoPages-COm_fUEM.js"
  },
  "/assets/SignalsUi-BMeDRdCa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1462a-iPQXH9LWNl1D7HIso7+J0xXueVE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 83498,
    "path": "../public/assets/SignalsUi-BMeDRdCa.js"
  },
  "/assets/SpecialtyStaffPicker-DWKeCFts.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"73f-z1r71r0gfCeROv4RJZrAAx8avz0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1855,
    "path": "../public/assets/SpecialtyStaffPicker-DWKeCFts.js"
  },
  "/assets/SocialPostDetail-COZsQD4O.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2e90-lqiCgHyga12sECrk77uj9QumYQU"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 11920,
    "path": "../public/assets/SocialPostDetail-COZsQD4O.js"
  },
  "/assets/StaffPermissionEditor-D45xHbPy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6c55-nnSaAWy/muP0jPj4GIbUT2CVB9U"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 27733,
    "path": "../public/assets/StaffPermissionEditor-D45xHbPy.js"
  },
  "/assets/StatusBadge-_V4rlnPe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1832-MH5H846esmvAYsQoPJ6v8PGbYJY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 6194,
    "path": "../public/assets/StatusBadge-_V4rlnPe.js"
  },
  "/assets/TitleRoleDefaults-C6fUMFmC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1abc-2bHqneduhJ/AifQgjRAR1+yqFH4"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 6844,
    "path": "../public/assets/TitleRoleDefaults-C6fUMFmC.js"
  },
  "/assets/ZaloInteractionReminder-DLx_AY8e.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141a-41qJYhXzxhlkkCo3zxLLeptbGvA"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 5146,
    "path": "../public/assets/ZaloInteractionReminder-DLx_AY8e.js"
  },
  "/assets/alert-dialog-CNkdJthA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123f-U5PFvFPe/KVMuBe9Db7Oc6+w3gc"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 4671,
    "path": "../public/assets/alert-dialog-CNkdJthA.js"
  },
  "/assets/ai-knowledge-BrvKVUdA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4185-onVXZj6KiCrJm88AcfJlOqUHUjw"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 16773,
    "path": "../public/assets/ai-knowledge-BrvKVUdA.js"
  },
  "/assets/api-BPfzpndv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"945-8LnqMDWn6mF62gzIoDlnlb85E5k"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 2373,
    "path": "../public/assets/api-BPfzpndv.js"
  },
  "/assets/api-C1kLXAu1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"178-jE3otoPu3jE/z2UAyqgnKeKZD1o"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 376,
    "path": "../public/assets/api-C1kLXAu1.js"
  },
  "/assets/api-C66XF2aA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"449-t0gaFs4CjeVeRPfevfu+azRpPtU"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1097,
    "path": "../public/assets/api-C66XF2aA.js"
  },
  "/assets/api-ChN3s9VK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cbb-HAmOEWdJga3Z3QZlSGIOu6PmDRo"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 3259,
    "path": "../public/assets/api-ChN3s9VK.js"
  },
  "/assets/approvals-GIdi0W9C.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aa2-Fq8B/iEVnhRVThE211laijlYwpE"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 10914,
    "path": "../public/assets/approvals-GIdi0W9C.js"
  },
  "/assets/archive-C6OA2oWD.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fe-1kXoUDUfFjo8XouUIYA1q6m8VPs"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 254,
    "path": "../public/assets/archive-C6OA2oWD.js"
  },
  "/assets/area-C9m7P8Y4.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"21f-N1uoea9H/+DPkUbtihESFuwj6yY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 543,
    "path": "../public/assets/area-C9m7P8Y4.js"
  },
  "/assets/arrow-right-CyFrA768.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a6-DXUjOosAibXLkvioqXbUX2D9nV4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 166,
    "path": "../public/assets/arrow-right-CyFrA768.js"
  },
  "/assets/arrow-right-left-iD0KiohA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f9-j+/5UZoA3IfX///RRrdXzjnD7hY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 249,
    "path": "../public/assets/arrow-right-left-iD0KiohA.js"
  },
  "/assets/assistant.functions-DgJhHhcN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"496-oDvFeB5M1aZg2aWaWEBDLek/HBg"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1174,
    "path": "../public/assets/assistant.functions-DgJhHhcN.js"
  },
  "/assets/attendance-C60l29zs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50ce-LBuRTLEh2ADnmqDBREOn5jUWm8A"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 20686,
    "path": "../public/assets/attendance-C60l29zs.js"
  },
  "/assets/biz.3k-Cc30IryX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"391-R3YkQhjMtc8hL9twlIujN8d1anc"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 913,
    "path": "../public/assets/biz.3k-Cc30IryX.js"
  },
  "/assets/biz.3k-area-Crd_CN9s.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4df-WX59zTk3ELXnMQFqfY9EY1GmQts"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 1247,
    "path": "../public/assets/biz.3k-area-Crd_CN9s.js"
  },
  "/assets/biz.crm-DX-xAiy0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4cf6e-FVwDnvm83Byv+An5zVUL72F2m2U"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 315246,
    "path": "../public/assets/biz.crm-DX-xAiy0.js"
  },
  "/assets/biz.goals-hKLM4h9E.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91e3-qZs5S+xGSoVHDUG5+14w7wX6LWk"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 37347,
    "path": "../public/assets/biz.goals-hKLM4h9E.js"
  },
  "/assets/biz.index-Cj0U1b68.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e70e-yZzBwWAtt/dGzOwB3lyx+hdPVZI"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 59150,
    "path": "../public/assets/biz.index-Cj0U1b68.js"
  },
  "/assets/biz.approvals-Dk6IXMXa.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5be6-o2uqRs1ITlkMG7VC+Mr/Dvvdji4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 23526,
    "path": "../public/assets/biz.approvals-Dk6IXMXa.js"
  },
  "/assets/biz.plans-DWzwzAOh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6d7-lirepqH0JkCJRHR0xXoo/Ozjmuc"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1751,
    "path": "../public/assets/biz.plans-DWzwzAOh.js"
  },
  "/assets/biz.products-BMRjZ9Rh.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"25f-HmsbggSJDXccfDmq0z2GCLzMXPA"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 607,
    "path": "../public/assets/biz.products-BMRjZ9Rh.js"
  },
  "/assets/biz.sale-work-QpaLfiez.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"30a8-gllevPOG+6CC+wgGYwQvtXNcVj0"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 12456,
    "path": "../public/assets/biz.sale-work-QpaLfiez.js"
  },
  "/assets/book-open-2Jc0qJwo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"118-+Ol5PZTJcmE7/3gNi23RiOHJcR0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 280,
    "path": "../public/assets/book-open-2Jc0qJwo.js"
  },
  "/assets/biz.reports-DVE5mQ54.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4459-HB2AiknJJp1aLMsvjK4Awln3NA4"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 17497,
    "path": "../public/assets/biz.reports-DVE5mQ54.js"
  },
  "/assets/brands._id-BlNAtBYW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"af-+7sC+/qRiSj3wBIquZihIX+9TyA"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 175,
    "path": "../public/assets/brands._id-BlNAtBYW.js"
  },
  "/assets/biz.settings-CKMKDU_T.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7c01-zgQQIPcKRkwVnyM6L30doz0cOgE"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 31745,
    "path": "../public/assets/biz.settings-CKMKDU_T.js"
  },
  "/assets/brands._id-f8o7RTFt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"5d27-2PQXGkmO7GOWd2tkr72Dhe4Fxq4"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 23847,
    "path": "../public/assets/brands._id-f8o7RTFt.js"
  },
  "/assets/brands.index-BmC1avIe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cdd-2UaPekbd5y+VMMxbBzyOeFGjOtM"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 7389,
    "path": "../public/assets/brands.index-BmC1avIe.js"
  },
  "/assets/calendar-clock-CGnpGSXc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"17b-LyIEDluuNxJW7uRGYs+t3ZUMtio"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 379,
    "path": "../public/assets/calendar-clock-CGnpGSXc.js"
  },
  "/assets/chart-CkfSwT72.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115d-RhvJ4WVyCTPsskFIv8IyQwUzLwQ"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 4445,
    "path": "../public/assets/chart-CkfSwT72.js"
  },
  "/assets/chevron-left-DlkwnbmM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"83-mYxLHEDOkwyjW4c7ajQrbyMTBdQ"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 131,
    "path": "../public/assets/chevron-left-DlkwnbmM.js"
  },
  "/assets/chevron-up-BFuVQ18j.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"81-Ow3zonzxppiFf5cWIOZffSXQzTI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 129,
    "path": "../public/assets/chevron-up-BFuVQ18j.js"
  },
  "/assets/chinh-sach-bao-mat-Q2r_OWmf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11cd-Utula6MPmhNWaO4SAQf9ofX+hVI"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 4557,
    "path": "../public/assets/chinh-sach-bao-mat-Q2r_OWmf.js"
  },
  "/assets/circle-alert-DOJODN8t.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fb-6GMyhQS0ZU9w80G3idER/pjOKT4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 251,
    "path": "../public/assets/circle-alert-DOJODN8t.js"
  },
  "/assets/circle-check-tiEedI9B.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b3-aUetRuyt/+t95xy3TtgDmANNSCQ"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 179,
    "path": "../public/assets/circle-check-tiEedI9B.js"
  },
  "/assets/clock-3-DQ3KyJxr.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-QuNvQbNvtxQI1TZOjO2xaCMk/K8"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 170,
    "path": "../public/assets/clock-3-DQ3KyJxr.js"
  },
  "/assets/command-EnGDX3xJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3756-QrLvaFWkAylvG9l6MsvS6OWrW4g"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 14166,
    "path": "../public/assets/command-EnGDX3xJ.js"
  },
  "/assets/clock-DnDz5Hoe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"aa-2BVsDuqoKPOlLUOTKa1JVN3EpdY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 170,
    "path": "../public/assets/clock-DnDz5Hoe.js"
  },
  "/assets/community-BDSaNTC1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b4f-e+y/pkpdbYr5U7h/iS3YbE7gwjw"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 2895,
    "path": "../public/assets/community-BDSaNTC1.js"
  },
  "/assets/copy-jLYEDy92.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ed-fC8S8lGqTJN51HiUEt5WVUZuAnI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 237,
    "path": "../public/assets/copy-jLYEDy92.js"
  },
  "/assets/database-C3ppO-Nn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f4-gcXrI2x4PHTX2cUTsirv6NfbHHs"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 244,
    "path": "../public/assets/database-C3ppO-Nn.js"
  },
  "/assets/deadline-DO2_x4NT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a58-EGEiEYqmVQoYw21y9K+o1B5znZE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 2648,
    "path": "../public/assets/deadline-DO2_x4NT.js"
  },
  "/assets/deep-link-Cip1Q8Ki.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"14b-KMM6nhWPx5ijG/CVyRki4IgX0f0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 331,
    "path": "../public/assets/deep-link-Cip1Q8Ki.js"
  },
  "/assets/design-CSyAtAzQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b10-jJd9J8Cw5EpXBSJVkOFNLg+GvR4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 2832,
    "path": "../public/assets/design-CSyAtAzQ.js"
  },
  "/assets/design.marketing-DzD9PAcl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"47a-06TYkytAUyOL6fyNOnb/mtY5bdA"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1146,
    "path": "../public/assets/design.marketing-DzD9PAcl.js"
  },
  "/assets/design.mockups-CWBkhR3E.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"476-3Hk5sa24e0B+k3aCISaGpvHs8lM"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1142,
    "path": "../public/assets/design.mockups-CWBkhR3E.js"
  },
  "/assets/design.reports-nU2jEllQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"470-tSW7RPxkUgpK6P5fFl7Y6fu4HIk"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1136,
    "path": "../public/assets/design.reports-nU2jEllQ.js"
  },
  "/assets/design.photo-Y_s6elLJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"46f-izO2j8wz0QPloqpEjMpIuY1LGoI"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1135,
    "path": "../public/assets/design.photo-Y_s6elLJ.js"
  },
  "/assets/distribution.3k-DNQ7OYdT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4f5-O7oIG1BkDsFO6GVslSFY+tTnsnc"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1269,
    "path": "../public/assets/distribution.3k-DNQ7OYdT.js"
  },
  "/assets/distribution.plans-Bu8Wzxz3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31e-4tzllvmdIBoZ5aL28OeY3h0GybE"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 798,
    "path": "../public/assets/distribution.plans-Bu8Wzxz3.js"
  },
  "/assets/documentQueries-BGRq-orq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d63-K7hiQTkzETMBacoz9FH1hQqLfww"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 3427,
    "path": "../public/assets/documentQueries-BGRq-orq.js"
  },
  "/assets/documents-D653ogvf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13de-ia/BJDVfDp7tfeGsG5GUTbtOhrI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 5086,
    "path": "../public/assets/documents-D653ogvf.js"
  },
  "/assets/download-BjbRemIg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e9-2qYhY9Phkpc/9xSHhzbpMrJi4lU"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 233,
    "path": "../public/assets/download-BjbRemIg.js"
  },
  "/assets/ellipsis-DDOIkNym.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"e3-JNb/t+lxAyYWI5RXqGhFq/FqAWI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 227,
    "path": "../public/assets/ellipsis-DDOIkNym.js"
  },
  "/assets/external-link-DC1U46rR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fc-a160WmaSr1AYqHcKnE/lre7d5F8"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 252,
    "path": "../public/assets/external-link-DC1U46rR.js"
  },
  "/assets/file-check-corner-Bb7aFqFN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13c-/Mnr3LMZuDijh6EzMWylEs+p018"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 316,
    "path": "../public/assets/file-check-corner-Bb7aFqFN.js"
  },
  "/assets/file-plus-corner-Bat0Pi1k.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"15e-qO0CMHk4oKMwHKv3DRM6KfqXfK0"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 350,
    "path": "../public/assets/file-plus-corner-Bat0Pi1k.js"
  },
  "/assets/finance.advance-DkBnzWmm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-OPhObxA2x4u73cI7+kDr05MqnLo"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 458,
    "path": "../public/assets/finance.advance-DkBnzWmm.js"
  },
  "/assets/finance.incoming._id-V7Tz7VPJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"348c-PHRyKzssB9rPezI4l2laGX6Wicw"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 13452,
    "path": "../public/assets/finance.incoming._id-V7Tz7VPJ.js"
  },
  "/assets/finance.incoming.index-Ba-dsqV8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"827c-4PYDZ8+xjyBNH7tDwqEplvn2Ymo"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 33404,
    "path": "../public/assets/finance.incoming.index-Ba-dsqV8.js"
  },
  "/assets/finance.payment-DZBwE9eM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ca-vjjB6UxWfzA6NfH4CAg5k5UYrbk"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 458,
    "path": "../public/assets/finance.payment-DZBwE9eM.js"
  },
  "/assets/finance.salary-C4ybxsR3.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d1-r+z+DsXJMSaPqM+QOQRMX1xAH80"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 465,
    "path": "../public/assets/finance.salary-C4ybxsR3.js"
  },
  "/assets/goals-Cxc9Pzof.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76e-B9chPDXvfYrfY8R97k++oIqmGvY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1902,
    "path": "../public/assets/goals-Cxc9Pzof.js"
  },
  "/assets/history-C8H_Hpk0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ee-L1BsKDXbAGZW2OpTUEhvZAbv9Ow"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 238,
    "path": "../public/assets/history-C8H_Hpk0.js"
  },
  "/assets/hooks-D290vYid.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"135-F/FJkg/SF2OMiJSyVHsO35jtEME"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 309,
    "path": "../public/assets/hooks-D290vYid.js"
  },
  "/assets/image-ChJUlHNI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10e-nNgk9MhNvqSWSkFaFFalecf1zrM"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 270,
    "path": "../public/assets/image-ChJUlHNI.js"
  },
  "/assets/image-plus-CLNryVAp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"16c-hl+0Ez1g0RVWoFd/D0Vz0lWw8xY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 364,
    "path": "../public/assets/image-plus-CLNryVAp.js"
  },
  "/assets/inbox-CAX-7Rj-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6058-dEN3nMyIa9KDg6oOzLBj81vPkuA"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 24664,
    "path": "../public/assets/inbox-CAX-7Rj-.js"
  },
  "/assets/inbox-CONDk2ev.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11f-66Ud3kpVohoJpjl/2QbfqFFuRvI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 287,
    "path": "../public/assets/inbox-CONDk2ev.js"
  },
  "/assets/index-D342TjYg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"87d-U8b0teq6400cSYS3qHaLvjH/3Iw"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 2173,
    "path": "../public/assets/index-D342TjYg.js"
  },
  "/assets/index-D5spd74Y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"37da-uBnMvcGUJ8CYp9YiNpoC/LBKGF0"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 14298,
    "path": "../public/assets/index-D5spd74Y.js"
  },
  "/assets/info-CHaVLw-m.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cd-/9IdidTSuHkvM1oURfJLml7mQI8"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 205,
    "path": "../public/assets/info-CHaVLw-m.js"
  },
  "/assets/k3-center-uXRKGhLn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ec-zmR4Pamp4rqBy8TQUhcPYNOvhbk"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 1260,
    "path": "../public/assets/k3-center-uXRKGhLn.js"
  },
  "/assets/k3_.unit._unit-B3QspEST.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"508-S57fkGzk1+Rz37bawVnhAXY/u/M"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1288,
    "path": "../public/assets/k3_.unit._unit-B3QspEST.js"
  },
  "/assets/key-round-DjOvaJ-T.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"164-IqSqpfRH1TPwAREBJABuDCAS5Jw"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 356,
    "path": "../public/assets/key-round-DjOvaJ-T.js"
  },
  "/assets/leave-DP6YYCMn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8356-yrobE38d52WN95vOi+aTEQsv0aw"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 33622,
    "path": "../public/assets/leave-DP6YYCMn.js"
  },
  "/assets/link-2-0A1gXeRH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-RTAKt/i8xkMC8Y6TAFcozh71XXw"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 243,
    "path": "../public/assets/link-2-0A1gXeRH.js"
  },
  "/assets/link-DQbU5peJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"101-ZtSNgVZWi5zSSZ1cfjD1CGmkPA0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 257,
    "path": "../public/assets/link-DQbU5peJ.js"
  },
  "/assets/loader-circle-O4F-7l4b.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"91-p1UF3kZ/gi7JG6nzZ9nvcDczOzM"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 145,
    "path": "../public/assets/loader-circle-O4F-7l4b.js"
  },
  "/assets/local._id-BgQa9Yhw.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2aee-UU7mFn0miNkKDZPqMs5RwNOGXDw"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 10990,
    "path": "../public/assets/local._id-BgQa9Yhw.js"
  },
  "/assets/local.index-B8UmXEq7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"18cb-tZPt2XU1wNfTcDpvWGxrgwNn7fI"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 6347,
    "path": "../public/assets/local.index-B8UmXEq7.js"
  },
  "/assets/lock-Dnz-KHt-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cf-JdaogiQAR2+yYSSiJ0dYAnKs+s4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 207,
    "path": "../public/assets/lock-Dnz-KHt-.js"
  },
  "/assets/lock-keyhole-J4NWSE2y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"100-eZr2WGiFYvawikdw86yewNRaiOM"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 256,
    "path": "../public/assets/lock-keyhole-J4NWSE2y.js"
  },
  "/assets/logic-BI7PLFZW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cc0-PVa+pYv+lgpNp3D0/f/egZRUTs4"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 3264,
    "path": "../public/assets/logic-BI7PLFZW.js"
  },
  "/assets/logic-B5xRy78C.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2846-dcOgKlEvfiiPYMM/xr+jANQneK0"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 10310,
    "path": "../public/assets/logic-B5xRy78C.js"
  },
  "/assets/logic-BvflAUCX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"34cd-3Nprg0EO4tAEQUjkokVWvfDvZt4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 13517,
    "path": "../public/assets/logic-BvflAUCX.js"
  },
  "/assets/logic-CRLOGxw8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c01-xyhvppXbcjB9+GVWIlhiYWJhSSM"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 3073,
    "path": "../public/assets/logic-CRLOGxw8.js"
  },
  "/assets/login-D5LewZSS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1cf4-qQSr0G1EBsEdM3FfW0gPaaNx4RY"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 7412,
    "path": "../public/assets/login-D5LewZSS.js"
  },
  "/assets/marketing.3k-BdvhLLmL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"50b-aCqBik43Ynmmng5eyuLrn66TsAI"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1291,
    "path": "../public/assets/marketing.3k-BdvhLLmL.js"
  },
  "/assets/marketing.plans-D-kn_O5I.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"31c-pm/U0jeoI4sHjhW96oFp9t0X0pQ"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 796,
    "path": "../public/assets/marketing.plans-D-kn_O5I.js"
  },
  "/assets/marketingSpecialties-CmE9xKNy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"26d-bmVKtFj66ymSKxjYGqXjW9ZpD+M"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 621,
    "path": "../public/assets/marketingSpecialties-CmE9xKNy.js"
  },
  "/assets/message-circle-ZiJ2Oq6F.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52b-yB83jsdlwTqfp6LTQlBvKDDBgS4"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1323,
    "path": "../public/assets/message-circle-ZiJ2Oq6F.js"
  },
  "/assets/minus-MjUaSWr6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"76-pL1MLSpH2w/0KNdtBd3oiR7CjGA"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 118,
    "path": "../public/assets/minus-MjUaSWr6.js"
  },
  "/assets/index-DqKwuxrU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f97dc-H4gP4IM/OQS/FttaBi5VWCNptj0"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1021916,
    "path": "../public/assets/index-DqKwuxrU.js"
  },
  "/assets/model-DITT3R7P.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"810-c/9bX6G0ogpaCeCOb6Ehqa9jRMU"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 2064,
    "path": "../public/assets/model-DITT3R7P.js"
  },
  "/assets/network-DFNl_LDn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"181-9pBUNaqiAV0NyESpV43ts69lJjU"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 385,
    "path": "../public/assets/network-DFNl_LDn.js"
  },
  "/assets/okr-B4NSD02-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d7d9-dGAVdwmqfMR93TSN49NNxcyIR1E"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 55257,
    "path": "../public/assets/okr-B4NSD02-.js"
  },
  "/assets/okrs-CVxmAplb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1e3-NAddEnEy2mkOw+litT0uHvAFN+k"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 483,
    "path": "../public/assets/okrs-CVxmAplb.js"
  },
  "/assets/operations_.3k-DOfmyAYA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fb-fLPkz94+1nMrq4jng1hVutj5Tgk"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1275,
    "path": "../public/assets/operations_.3k-DOfmyAYA.js"
  },
  "/assets/operations_.3k-accounting-C2svceTQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4fa-MgM1gZii85/PozMCayBNojwyv14"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1274,
    "path": "../public/assets/operations_.3k-accounting-C2svceTQ.js"
  },
  "/assets/operations_.3k-hr-qQVVztnp.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"509-yWe+iZw69jwCIdgu+UtfKx0mElc"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1289,
    "path": "../public/assets/operations_.3k-hr-qQVVztnp.js"
  },
  "/assets/order-quotes._id-Cs4hjo_V.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6eed-Bfskn8PCRZzuBtNzz9D7rGNy/SE"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 28397,
    "path": "../public/assets/order-quotes._id-Cs4hjo_V.js"
  },
  "/assets/order-quotes.index-e_QG2I4I.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4a51-mhFLKHyUdq1eALiO/OLbgc4SEj4"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 19025,
    "path": "../public/assets/order-quotes.index-e_QG2I4I.js"
  },
  "/assets/order-quotes.new-DUv4hz3y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"63b0-+Y9su0+t7UxRFUq+29mBbtO7VeE"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 25520,
    "path": "../public/assets/order-quotes.new-DUv4hz3y.js"
  },
  "/assets/order-quotes.report-DUIn2bVk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8dfb-8dip/BkDIuOW9EL52e9XeIbQwRs"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 36347,
    "path": "../public/assets/order-quotes.report-DUIn2bVk.js"
  },
  "/assets/order-tracking._id-CfTrGNQk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"75fa-eEjOcCLgqHJDbTcxDr+mX4noIzQ"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 30202,
    "path": "../public/assets/order-tracking._id-CfTrGNQk.js"
  },
  "/assets/order-tracking.index-DADLze0E.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"531d-MryKy3XcyBgy/sQ/QUF6q1fTrmg"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 21277,
    "path": "../public/assets/order-tracking.index-DADLze0E.js"
  },
  "/assets/orders-BqrooqCT.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4ce-sr0SaPEjlKBezgui8jMWoOrri7c"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 1230,
    "path": "../public/assets/orders-BqrooqCT.js"
  },
  "/assets/organization-B1zv3K_V.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"662-mXn/h6NM5wAp7RSWP4t7isqsRgY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 1634,
    "path": "../public/assets/organization-B1zv3K_V.js"
  },
  "/assets/organization-em5Xvyo8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a46e-0rC3K8f+bPOQyad3koXLP6fOkIk"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 42094,
    "path": "../public/assets/organization-em5Xvyo8.js"
  },
  "/assets/paperclip-DLbrUVf-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ea-Iui0CrsMqs8gRzbujCf31V/3gUA"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 234,
    "path": "../public/assets/paperclip-DLbrUVf-.js"
  },
  "/assets/pencil-line-3xzDtidj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"13f-g+Vmf6ZXuax2+Gi8GyVy1nHqniY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 319,
    "path": "../public/assets/pencil-line-3xzDtidj.js"
  },
  "/assets/pencil-UowGSFvG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"115-5UZpZ2Utx8757rhP9lIPdPHw+yE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 277,
    "path": "../public/assets/pencil-UowGSFvG.js"
  },
  "/assets/pending-BeCus3oB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"94e-+nMG39Bmnz0XKzDgzfC3Do2SUpU"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 2382,
    "path": "../public/assets/pending-BeCus3oB.js"
  },
  "/assets/percent-DxkvD9ez.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f3-DWpSaW45Kkr52gHduqjpyOQcVMs"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 243,
    "path": "../public/assets/percent-DxkvD9ez.js"
  },
  "/assets/phone-Wi58B9ED.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"143-6ZIgcysGBybg6Dm9XkAwjHOq3Zw"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 323,
    "path": "../public/assets/phone-Wi58B9ED.js"
  },
  "/assets/play-cWxyrJpg.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"bf-OrD9I9Xa98hu5J9KgM6e0TqQiTA"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 191,
    "path": "../public/assets/play-cWxyrJpg.js"
  },
  "/assets/plus-DbgtKyv7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9a-vpNzD1JC8GTyeh8LfdK8v1ZKK5Y"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 154,
    "path": "../public/assets/plus-DbgtKyv7.js"
  },
  "/assets/procurement_.suppliers-C9buqcJJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"8536-uV4gxhQJ50DUh/e19vZmtbpWKIQ"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 34102,
    "path": "../public/assets/procurement_.suppliers-C9buqcJJ.js"
  },
  "/assets/profile-CNUiB_Cz.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2a46-nkaKOVUltZap/E1VQk6wYoUGstc"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 10822,
    "path": "../public/assets/profile-CNUiB_Cz.js"
  },
  "/assets/refresh-cw-Ddqcoc40.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"142-pRvSoT3lTi2mbRIK9NZ1T/YOR1s"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 322,
    "path": "../public/assets/refresh-cw-Ddqcoc40.js"
  },
  "/assets/queries-D3MUP_uP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"a03-9KrjzQdnBiDZ9/483Ff0ie3k3TI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 2563,
    "path": "../public/assets/queries-D3MUP_uP.js"
  },
  "/assets/register-BYdBr75g.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"11a2-r5AQI/RdjgphQPmuQOgwiEBtz38"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 4514,
    "path": "../public/assets/register-BYdBr75g.js"
  },
  "/assets/reset-password-DJDeKOc6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"f95-wRmwoL/Ma3OdZuiXyWrEFI26QI8"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 3989,
    "path": "../public/assets/reset-password-DJDeKOc6.js"
  },
  "/assets/rollingQueries-C3PORFiE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"9ec-P0/2poGqyl8oxi2cLEK7xsZJAbQ"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 2540,
    "path": "../public/assets/rollingQueries-C3PORFiE.js"
  },
  "/assets/rotate-ccw-bxqBDgho.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"c9-1mJEglQMPS2DviWLdmbDWkG4F7g"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 201,
    "path": "../public/assets/rotate-ccw-bxqBDgho.js"
  },
  "/assets/rotate-cw-CLl0AiFZ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca-EbvSuIjVMUpFUE+hy5R87qlYMs0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 202,
    "path": "../public/assets/rotate-cw-CLl0AiFZ.js"
  },
  "/assets/sao.admin-B_4avm5r.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b9-B0mMzhhaJb6Qj1lQUWHs0HdQZ1E"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 441,
    "path": "../public/assets/sao.admin-B_4avm5r.js"
  },
  "/assets/sao.earn-DyvSIxms.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-16qIG+UD7Rhan32Fdyx419boXk0"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 440,
    "path": "../public/assets/sao.earn-DyvSIxms.js"
  },
  "/assets/sao.index-B5XjxwfF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1ba-ec4c3udok2TYzHWuFC+D/0K/RuI"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 442,
    "path": "../public/assets/sao.index-B5XjxwfF.js"
  },
  "/assets/sao.leaderboard-DZhwxPuX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1afc-EJdrqNZL1bdgfKm9ZhYhZYPpkmI"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 6908,
    "path": "../public/assets/sao.leaderboard-DZhwxPuX.js"
  },
  "/assets/sao.shop-BQ3s07Wy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1b8-9Z3D05VAGjOxNqe7eyE+1eR4O7Y"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 440,
    "path": "../public/assets/sao.shop-BQ3s07Wy.js"
  },
  "/assets/send-BReDIe5r.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"123-2coipBvqa9ICd+kUS/T+icJ4SLM"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 291,
    "path": "../public/assets/send-BReDIe5r.js"
  },
  "/assets/select-CfD8zoKF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"56b7-K3bQNO6/wcwfCa++NAg8ZqAZ4LI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 22199,
    "path": "../public/assets/select-CfD8zoKF.js"
  },
  "/assets/settings-2-0XI9JVXF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"fd-PdLgehBAny2Eva07HPryGWPzwCs"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 253,
    "path": "../public/assets/settings-2-0XI9JVXF.js"
  },
  "/assets/settings-CxAKyoQG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"db09-B0wUl9FxI/9UDxl/4inZLcewH3I"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 56073,
    "path": "../public/assets/settings-CxAKyoQG.js"
  },
  "/assets/shield-alert-BwoSVPyG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"162-h7BlGDYzIHGADF74xxYFYotgUgI"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 354,
    "path": "../public/assets/shield-alert-BwoSVPyG.js"
  },
  "/assets/shield-check-BsCDsRg0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"141-okpAAqN9lNi2Td3yJcWsCLQBmKE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 321,
    "path": "../public/assets/shield-check-BsCDsRg0.js"
  },
  "/assets/showroom-DK7mXKk5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"183a-CSZvixUXF9nquiRo+5Db2zMfEeQ"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 6202,
    "path": "../public/assets/showroom-DK7mXKk5.js"
  },
  "/assets/showroom_.3k-BknTYdJ7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"4e2-Y/qmulaR6rlbgNlYnm5KFtPYNqU"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1250,
    "path": "../public/assets/showroom_.3k-BknTYdJ7.js"
  },
  "/assets/showroom_.plans-DIeCwSoJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"312-sKMeLGe26dBiX6IiF0xv3+cMWpE"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 786,
    "path": "../public/assets/showroom_.plans-DIeCwSoJ.js"
  },
  "/assets/showroom_.shifts-QNBJSuuq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7b07-yplrKiR56HoDbKo77+4qJG04e1o"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 31495,
    "path": "../public/assets/showroom_.shifts-QNBJSuuq.js"
  },
  "/assets/showroom_.suppliers-DtqBFgK5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"29-crG9x4dYeQi7xsfEfaRvCOejUcg"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 41,
    "path": "../public/assets/showroom_.suppliers-DtqBFgK5.js"
  },
  "/assets/signal-CfeEbIxc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10d-c+NYqsumB7sOTXUMYxKtON2Eyb0"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 269,
    "path": "../public/assets/signal-CfeEbIxc.js"
  },
  "/assets/signals.index-B9DIBLlH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"359-xJ5Zfqbr9uJ8cGKTUOUJFudG74s"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 857,
    "path": "../public/assets/signals.index-B9DIBLlH.js"
  },
  "/assets/skeleton-CKfvZ_ht.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b1-E92eSa23QmBP0jpECslEMLOXRLg"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 177,
    "path": "../public/assets/skeleton-CKfvZ_ht.js"
  },
  "/assets/social._id-CC7zSQxA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"52ca-zt8kdXXdzwL5FbP3mZpl5DSQ92g"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 21194,
    "path": "../public/assets/social._id-CC7zSQxA.js"
  },
  "/assets/signals.report-D70F0yQP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"dc8e-ni2+gpcbeMm+wxsBnNr2sgDRuV0"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 56462,
    "path": "../public/assets/signals.report-D70F0yQP.js"
  },
  "/assets/social.index-CmUy1PPQ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"24ec-GCwi8mzGQXacQyIG+NPmz8pBkNc"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 9452,
    "path": "../public/assets/social.index-CmUy1PPQ.js"
  },
  "/assets/states-D4afSZ3f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"196c-V9/VQglvB2uYaw/p2c4lTYhUnhY"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 6508,
    "path": "../public/assets/states-D4afSZ3f.js"
  },
  "/assets/styles-CMIi9ln2.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"34e89-UGu7mEhjAhIKgyKUVdtuz/B5eOw"',
    "mtime": "2026-12-04T14:26:27.472Z",
    "size": 216713,
    "path": "../public/assets/styles-CMIi9ln2.css"
  },
  "/assets/table-8dp_aGPX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"62c-LiHQn/zVR5PLPHLQEzMEjiwdndk"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 1580,
    "path": "../public/assets/table-8dp_aGPX.js"
  },
  "/assets/table-ClKJ8R2u.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1d2-QgDVSCdQgKS9BZq5rCzVpTPYoDo"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 466,
    "path": "../public/assets/table-ClKJ8R2u.js"
  },
  "/assets/tabs-Bgca0fbv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ca1-PrL3zsqmWUVNhQzuiNHaTGTklhE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 3233,
    "path": "../public/assets/tabs-Bgca0fbv.js"
  },
  "/assets/textarea-Cbd-ev_u.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c7-DC3KNBx3BMVRp6VmCDpBIKocmM0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 455,
    "path": "../public/assets/textarea-Cbd-ev_u.js"
  },
  "/assets/timer-DvCS_svj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"ef-0dIet/Z5WVKMU8DIbNS+BGWP56o"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 239,
    "path": "../public/assets/timer-DvCS_svj.js"
  },
  "/assets/trash-2-Bd4cbRMx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"149-DoE/t+6AzB/3oIR+ziqr6AAWSN0"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 329,
    "path": "../public/assets/trash-2-Bd4cbRMx.js"
  },
  "/assets/trending-up-DpNPMa00.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b0-0UNL332sTJQyMZDSnO43mPASpTE"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 176,
    "path": "../public/assets/trending-up-DpNPMa00.js"
  },
  "/assets/triangle-alert-CBRpx94o.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"10a-WSJ9bnGfPNMcLzjN+ntA0NmXdlk"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 266,
    "path": "../public/assets/triangle-alert-CBRpx94o.js"
  },
  "/assets/types-D7FysIDo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"cefc-cTqwq67EB0tsjXpoTn+q0+xDJ0I"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 52988,
    "path": "../public/assets/types-D7FysIDo.js"
  },
  "/assets/types-DhkhfAIe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"170-myihNqV4A5r7RLorhogqZw5C7ok"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 368,
    "path": "../public/assets/types-DhkhfAIe.js"
  },
  "/assets/undo-2-BZGEfe_T.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"d1-PWCvlmK6Y/efELrvfKcj7B7Itxo"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 209,
    "path": "../public/assets/undo-2-BZGEfe_T.js"
  },
  "/assets/useRecordContext-Dc_EkPaN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"1c2-w+l8AQ7mSZN6TdU3WM4bDURiWR8"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 450,
    "path": "../public/assets/useRecordContext-Dc_EkPaN.js"
  },
  "/assets/user-plus-0YDT_icP.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"137-DFPqnRtSXmOavPrxWEuRA5RMPrM"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 311,
    "path": "../public/assets/user-plus-0YDT_icP.js"
  },
  "/assets/user-round-kvNKDlPE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"b7-g4RduSj8Jw0Kv4cCZcP2XO5I3BQ"',
    "mtime": "2026-12-04T14:26:27.478Z",
    "size": 183,
    "path": "../public/assets/user-round-kvNKDlPE.js"
  },
  "/assets/videos-JB6MMM4n.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"7e4f-anLJ2xWrPml6oC8SACFsHSxOb+M"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 32335,
    "path": "../public/assets/videos-JB6MMM4n.js"
  },
  "/assets/web-chat-D8A3pxOz.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"492f-faJsiAMfrekp8X/DaUU2jH/LXMM"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 18735,
    "path": "../public/assets/web-chat-D8A3pxOz.css"
  },
  "/assets/web-chat-DFX0qMKF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"6289-hT+9kZGevlC4iL1bdsWD2ZBJYyE"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 25225,
    "path": "../public/assets/web-chat-DFX0qMKF.js"
  },
  "/assets/web-contents-DlDdlU37.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"3d2d-T6IGnl35xrWDG9JHRzIkQDA2oI4"',
    "mtime": "2026-12-04T14:26:27.477Z",
    "size": 15661,
    "path": "../public/assets/web-contents-DlDdlU37.js"
  },
  "/assets/websites.index-CiM1xMXL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2ec0-osOgOuJrcYzbmu3D8qcxUI0WNvE"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 11968,
    "path": "../public/assets/websites.index-CiM1xMXL.js"
  },
  "/assets/xlsx-CNerDvZX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"68c87-iYcdqLSg6nl18J6BABJp3meqVNI"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 429191,
    "path": "../public/assets/xlsx-CNerDvZX.js"
  },
  "/assets/websites._id--Yr2ztAm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"2372a-tFR761rvjU1OK7flarWsyd6nUh4"',
    "mtime": "2026-12-04T14:26:27.479Z",
    "size": 145194,
    "path": "../public/assets/websites._id--Yr2ztAm.js"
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
