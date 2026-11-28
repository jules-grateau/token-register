/**
 * Key of a catalog icon (D-046, D-047): closed list of docs/design/icons.md, "Icônes produit".
 * The database stores the key, never the icon itself. Adding an icon = adding a key here, in the
 * API whitelist (api/src/utils/catalogIcons.ts) and in the client map
 * (client/src/config/catalogIcons.ts); both are checked against this type.
 */
export type CatalogIconKey =
  | 'beer'
  | 'wine'
  | 'cocktail'
  | 'soft_drink'
  | 'bottle'
  | 'water'
  | 'coffee'
  | 'hot_drink'
  | 'milk'
  | 'cup'
  | 'sandwich'
  | 'burger'
  | 'hot_dog'
  | 'pizza'
  | 'salad'
  | 'soup'
  | 'meat'
  | 'grill'
  | 'cheese'
  | 'snack'
  | 'cookie'
  | 'cake'
  | 'ice_cream'
  | 'candy'
  | 'fruit'
  | 'deposit'
  | 'ticket'
  | 'tshirt'
  | 'goodies';

export type ProductType = {
  id: number;
  name: string;
  price: number;
  categoryId: number;
  /** Optional icon (D-046). null or missing: the card shows the product's initial. */
  icon?: CatalogIconKey | null;
};

export type CartItemType = {
  product: ProductType;
  quantity: number;
  discountedAmount: number;
};

export type OrderItemType = {
  productId: number | null;
  productName: string;
  productPrice: number;
  categoryName: string;
  quantity: number;
  discountedAmount: number;
};

/**
 * How an order was paid, in the smallest unit of the currency (EUR instances only).
 * A mode that was not used is null. When both are set, their sum is the order total
 * (cash + card split). A total <= 0 has a single mode, whose amount is the total.
 * The cash received and the change given back are not stored.
 */
export type OrderPaymentType = {
  cashAmount: number | null;
  cardAmount: number | null;
};

export type OrderType = {
  id: number;
  date: number;
  items: OrderItemType[];
  /** null for orders placed before payments were recorded, and on token instances. */
  payment: OrderPaymentType | null;
};

/**
 * Machine-readable error codes returned by the API next to `error`.
 * - CASH_DAY_REQUIRED: no cash day is open, the sale is refused (D-061).
 * - CASH_DAY_ALREADY_OPEN: a day is already open, a second one cannot be started.
 * - NO_OPEN_CASH_DAY: nothing to close.
 * - CASH_DAY_CLOSED: the order belongs to a closed day; it is deleted from its day only.
 * - UNAUTHENTICATED: no valid session (missing, expired or revoked cookie): HTTP 401.
 * - FORBIDDEN: the account's role lacks the permission of the route: HTTP 403.
 * - ORIGIN_REFUSED: a write request sent from another site (Origin header): HTTP 403.
 * - INVALID_CREDENTIALS: wrong username or password, or disabled account (same answer): 401.
 * - TOO_MANY_ATTEMPTS: 5 failed logins for this username and IP, wait 1 minute: HTTP 429. Also
 *   5 wrong current passwords for this account and IP on POST /auth/password (D-064).
 * Accounts and passwords (D-064):
 * - PASSWORD_CHANGE_REQUIRED: the password is temporary; everything but GET /auth/me,
 *   POST /auth/logout and POST /auth/password answers 403 until it is changed.
 * - USERNAME_INVALID / PASSWORD_INVALID / ROLE_INVALID: the value breaks the rules (400).
 * - USERNAME_TAKEN: another account has this username, case ignored (409).
 * - SELF_ACCOUNT_CHANGE: an admin cannot deactivate nor change the role of their own account.
 * - SELF_PASSWORD_RESET: an admin cannot reset their own password from the accounts (409).
 * - LAST_ACTIVE_ADMIN: the change would leave no active admin (409).
 * - ACCOUNT_DISABLED: the password of a disabled account cannot be reset (409).
 * - ROLE_CHANGE_ACCOUNT_DISABLED: the role of a disabled account cannot be changed, even in the
 *   request that reactivates it (409).
 * - WRONG_PASSWORD: the current password given to POST /auth/password is wrong (400).
 * - SAME_PASSWORD: the new password is the current (or temporary) one (400).
 */
export type ApiErrorCode =
  | 'PAYMENT_REQUIRED'
  | 'CASH_DAY_REQUIRED'
  | 'CASH_DAY_ALREADY_OPEN'
  | 'NO_OPEN_CASH_DAY'
  | 'CASH_DAY_CLOSED'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'ORIGIN_REFUSED'
  | 'INVALID_CREDENTIALS'
  | 'TOO_MANY_ATTEMPTS'
  | 'PASSWORD_CHANGE_REQUIRED'
  | 'USERNAME_INVALID'
  | 'PASSWORD_INVALID'
  | 'ROLE_INVALID'
  | 'USERNAME_TAKEN'
  | 'SELF_ACCOUNT_CHANGE'
  | 'SELF_PASSWORD_RESET'
  | 'LAST_ACTIVE_ADMIN'
  | 'ACCOUNT_DISABLED'
  | 'ROLE_CHANGE_ACCOUNT_DISABLED'
  | 'WRONG_PASSWORD'
  | 'SAME_PASSWORD';

/** Body of a successful POST /orders: the new order and the cash day it belongs to (D-061). */
export type CreateOrderResponseType = {
  id: number;
  cashDayId: number;
};

/**
 * Totals of a cash day (D-061), in the smallest unit of the currency. `total` is the net total:
 * refunds and negative orders are deducted. `cashAmount` / `cardAmount` are null on token
 * instances, which record no payment (D-033), and for days converted to tokens (D-036).
 */
export type CashDaySummaryType = {
  total: number;
  cashAmount: number | null;
  cardAmount: number | null;
  orderCount: number;
};

/**
 * A cash day (D-061). Timestamps in ms since the epoch (UTC), shown in the device's local time.
 * `summary` is always computed from the day's orders. `announced` holds the totals frozen at the
 * close (null while open); `modifiedAfterClose` is true when an order was deleted afterwards.
 */
export type CashDayType = {
  id: number;
  openedAt: number;
  closedAt: number | null;
  summary: CashDaySummaryType;
  announced: CashDaySummaryType | null;
  modifiedAfterClose: boolean;
};

/** Body of GET /cash-days/current: the open day, or null when none is open. */
export type CurrentCashDayResponseType = {
  cashDay: CashDayType | null;
};

/** Body of POST /orders. `payment` is required on EUR instances and refused on token ones. */
export type CreateOrderRequestType = {
  items: CartItemType[];
  payment?: OrderPaymentType | null;
};

export type CategoryType = {
  id: number;
  name: string;
  /** Optional icon shown in the category tab (D-047). null or missing: the name only. */
  icon?: CatalogIconKey | null;
};

export type PostAPIResponseType = {
  id: number;
};

export type PaginationParams = {
  page: number;
  pageSize: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
};

export type PaginatedOrdersResponse = PaginatedResponse<OrderType>;

/** Currency of an instance. Amounts are always stored as integers in the smallest unit:
 * 1 token for TOKEN, 1 cent for EUR. */
export type CurrencyCode = 'TOKEN' | 'EUR';

/**
 * Role of a user account. The rights of a role come from the role -> permissions table
 * (api/src/db/auth.ts), never from the role name in the code.
 */
export type UserRole = 'admin' | 'manager' | 'cashier';

/**
 * What a role may do. Every protected API route requires one of them; a role without it gets
 * 403. Today the three roles have all of them, except `users` (account management): admin only.
 */
export type Permission = 'sale' | 'catalog' | 'cash_day' | 'order_delete' | 'users';

/** The logged-in user, as returned by POST /auth/login and GET /auth/me. */
export type AuthUserType = {
  id: number;
  username: string;
  role: UserRole;
  permissions: Permission[];
  /**
   * Temporary password (set by the admin at the creation or at a reset, D-064): to be changed
   * before anything else; the API refuses the rest with PASSWORD_CHANGE_REQUIRED.
   */
  mustChangePassword: boolean;
};

/** Body of POST /auth/login. */
export type LoginRequestType = {
  username: string;
  password: string;
};

/** Body of a successful POST /auth/login and of GET /auth/me. */
export type AuthResponseType = {
  user: AuthUserType;
};

/** Body of a refused POST /auth/login (429): seconds to wait before the next try. */
export type TooManyAttemptsResponseType = {
  error: string;
  code: 'TOO_MANY_ATTEMPTS';
  retryAfterSeconds: number;
};

/**
 * An account, as listed on the admin screen "Comptes" (D-064). Never any password nor hash.
 * GET /users: active accounts first, then by username (case ignored).
 */
export type UserAccountType = {
  id: number;
  username: string;
  role: UserRole;
  active: boolean;
  mustChangePassword: boolean;
};

/** Body of POST /users. The password is temporary: changed at the first login (D-064). */
export type CreateUserRequestType = {
  username: string;
  password: string;
  role: UserRole;
};

/** Body of PATCH /users/:id: the role, or the state (deactivate / reactivate). */
export type UpdateUserRequestType = {
  role?: UserRole;
  active?: boolean;
};

/** Body of POST /users/:id/reset-password: the temporary password typed by the admin. */
export type ResetPasswordRequestType = {
  password: string;
};

/** Body of POST /auth/password: one's own password (D-064). Answer: AuthResponseType. */
export type ChangePasswordRequestType = {
  currentPassword: string;
  newPassword: string;
};
