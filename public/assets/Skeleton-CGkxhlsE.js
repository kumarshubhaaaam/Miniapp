import { n as e } from "./createLucideIcon-tMDatneP.js";
var t = e(),
  n = ({ className: e = ``, ...n }) =>
    (0, t.jsx)(`div`, { className: `fx-skeleton rounded-lg ${e}`, ...n }),
  r = () =>
    (0, t.jsxs)(`div`, {
      className: `flex-shrink-0 w-[136px] sm:w-[160px] md:w-[178px] lg:w-[192px] min-[1600px]:w-[210px] space-y-2`,
      children: [
        (0, t.jsx)(n, { className: `w-full aspect-[2/3] rounded-[14px]` }),
        (0, t.jsxs)(`div`, {
          className: `space-y-1.5 pt-1.5`,
          children: [
            (0, t.jsx)(n, { className: `h-3.5 w-3/4 rounded` }),
            (0, t.jsx)(n, { className: `h-2.5 w-1/2 rounded` }),
          ],
        }),
      ],
    }),
  i = () =>
    (0, t.jsxs)(`div`, {
      className: `space-y-4`,
      children: [
        (0, t.jsxs)(`div`, {
          className: `flex items-center justify-between`,
          children: [
            (0, t.jsx)(n, { className: `h-7 w-44 rounded-full` }),
            (0, t.jsx)(n, { className: `h-7 w-20 rounded-full` }),
          ],
        }),
        (0, t.jsx)(`div`, {
          className: `flex gap-3 sm:gap-4 overflow-hidden`,
          children: Array.from({ length: 6 }).map((e, n) =>
            (0, t.jsx)(r, {}, n),
          ),
        }),
      ],
    }),
  a = ({ count: e = 12 }) =>
    (0, t.jsx)(`div`, {
      className: `grid grid-cols-2 min-[420px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 min-[1600px]:grid-cols-7 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8`,
      children: Array.from({ length: e }).map((e, r) =>
        (0, t.jsxs)(
          `div`,
          {
            className: `w-full space-y-2`,
            children: [
              (0, t.jsx)(n, {
                className: `w-full aspect-[2/3] rounded-[14px]`,
              }),
              (0, t.jsxs)(`div`, {
                className: `space-y-1.5 pt-1.5`,
                children: [
                  (0, t.jsx)(n, { className: `h-3.5 w-3/4 rounded` }),
                  (0, t.jsx)(n, { className: `h-2.5 w-1/2 rounded` }),
                ],
              }),
            ],
          },
          r,
        ),
      ),
    });
export { a as n, i as r, r as t };
