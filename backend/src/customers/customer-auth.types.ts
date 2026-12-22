export interface AuthenticatedCustomer {
  sub: string;
  email: string;
  role: 'CUSTOMER';
}
