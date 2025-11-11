import { IsString, Length } from 'class-validator';
export class CreateTicketDto { 
    @IsString() orderId: string; 
    @IsString() 
    @Length(5,1000) message: string; }
export class SendTicketMessageDto { 
    @IsString() ticketId: string; 
    @IsString() @Length(1,2000) message: string; }
