import { IsDateString, IsIn, IsString } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @IsIn(['Study Room A', 'Study Room B', 'Quiet Zone'])
  space: string;

  @IsDateString()
  date: string;

  @IsString()
  @IsIn([
    '09:00 - 10:00',
    '10:00 - 11:00',
    '11:00 - 12:00',
    '13:00 - 14:00',
    '14:00 - 15:00',
  ])
  timeSlot: string;
}
