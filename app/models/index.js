import mongoose from 'mongoose';
const { Schema, models } = mongoose;
const extra = { type: Schema.Types.Mixed, default: {} };
const merchantSchema = new Schema({
  accountId:{type:String,index:true,required:true}, shopId:{type:String,unique:true,required:true}, shopName:{type:String,required:true},
  ownerName:{type:String,default:''},email:{type:String,lowercase:true,trim:true,sparse:true,unique:true},phone:{type:String,trim:true,sparse:true,unique:true},hashedPassword:{type:String,select:false},
  sessionTokenHash:{type:String,select:false},sessionExpiresAt:Date,otpChallengeId:{type:String,select:false},otpHash:{type:String,select:false},otpExpiresAt:{type:Date,select:false},otpSentAt:{type:Date,select:false},otpAttempts:{type:Number,default:0,select:false},otpLockUntil:{type:Date,select:false},otpDemo:{type:Boolean,default:false,select:false},resetTokenHash:{type:String,select:false},resetExpiresAt:{type:Date,select:false},
  activeCategory:{type:String,enum:['kirana','electronics','pharmacy','garments','hardware','restaurant','salon','garage','construction','freelancer','wholesale','manufacturing','ecommerce','retail','service','custom'],required:true},businessCategory:{type:String,enum:['kirana','electronics','pharmacy','garments','hardware','restaurant','salon','garage','construction','freelancer','wholesale','manufacturing','ecommerce','retail','service','custom']},
  gstRate:{type:Number,default:5},loanReadinessScore:{type:Number,default:680},profile:extra,settings:extra,extraData:extra
},{timestamps:true,collection:'merchants'});
merchantSchema.index({accountId:1,activeCategory:1});
const customerSchema=new Schema({merchantId:{type:String,index:true,required:true},businessCategory:{type:String,required:true},externalId:String,name:{type:String,required:true},phone:{type:String,default:''},totalUdhaar:{type:Number,default:0},purchases:{type:Number,default:0},consent:{type:Boolean,default:false},lastTransactionAt:Date,extra:extra},{timestamps:true,collection:'customers'});
customerSchema.index({merchantId:1,name:1});
const inventorySchema=new Schema({merchantId:{type:String,index:true,required:true},businessCategory:{type:String,required:true},externalId:String,itemName:{type:String,required:true},quantity:{type:Number,default:0},unit:{type:String,default:'pcs'},unitPrice:{type:Number,default:0},costPrice:Number,lowStockThreshold:{type:Number,default:5},gst:{type:Number,default:0},extra:extra},{timestamps:true,collection:'inventories'});
inventorySchema.index({merchantId:1,itemName:1});
const transactionSchema=new Schema({merchantId:{type:String,index:true,required:true},businessCategory:{type:String,required:true},externalId:String,customerName:{type:String,default:'Walk-in Customer'},rawVoiceCommand:{type:String,default:''},transactionType:{type:String,enum:['sale_credit','repayment','cash_sale'],required:true},totalAmount:{type:Number,default:0},paidAmount:{type:Number,default:0},cashAmount:{type:Number,default:0},upiAmount:{type:Number,default:0},paymentMode:{type:String,enum:['Cash','UPI','Udhaar'],default:'Cash'},udhaarDelta:{type:Number,default:0},itemsAffected:{type:[{itemName:String,qty:Number,unit:String}],default:[]},whatsappSent:{type:Boolean,default:false},isUndone:{type:Boolean,default:false},extra:extra,createdAt:{type:Date,default:Date.now}},{timestamps:false,collection:'transactions'});
transactionSchema.index({merchantId:1,createdAt:-1});
const lekhaChatSchema=new Schema({merchantId:{type:String,index:true,required:true},businessCategory:{type:String,required:true},userQuery:{type:String,required:true},aiResponse:{type:String,default:''},createdAt:{type:Date,default:Date.now}},{collection:'lekha_chats'});
export const Merchant=models.Merchant||mongoose.model('Merchant',merchantSchema);
export const Customer=models.Customer||mongoose.model('Customer',customerSchema);
export const Inventory=models.Inventory||mongoose.model('Inventory',inventorySchema);
export const Transaction=models.Transaction||mongoose.model('Transaction',transactionSchema);
export const LekhaChat=models.LekhaChat||mongoose.model('LekhaChat',lekhaChatSchema);
