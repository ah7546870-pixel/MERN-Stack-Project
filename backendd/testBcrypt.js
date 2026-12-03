
import bcrypt from 'bcryptjs';

async function testBcrypt() {
  const password = 'myPassword12';

  const hashedPassword = await bcrypt.hash(password, 12);

  console.log('Hashed Password:', hashedPassword);

  const isMatch = await bcrypt.compare("myPassword12", hashedPassword);

  console.log('Password Match:', isMatch);
}

testBcrypt().catch(console.error);
