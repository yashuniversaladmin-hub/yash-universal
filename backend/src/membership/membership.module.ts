import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import {
  AdminMembershipController,
  CustomerLoyaltyController,
  CustomerMembershipController,
} from './membership.controller';
import { MembershipAdminService } from './membership-admin.service';
import { MembershipService } from './membership.service';

@Module({
  imports: [AuditModule],
  controllers: [
    CustomerMembershipController,
    CustomerLoyaltyController,
    AdminMembershipController,
  ],
  providers: [MembershipService, MembershipAdminService],
  exports: [MembershipService],
})
export class MembershipModule {}
