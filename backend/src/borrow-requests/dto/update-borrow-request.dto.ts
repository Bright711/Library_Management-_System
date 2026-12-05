import { IsEnum } from 'class-validator';
import { BorrowRequestStatus } from '../borrow-request-status';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowRequestStatus)
  status: BorrowRequestStatus;
}
