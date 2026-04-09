import { compare, hash } from 'bcrypt';
export const generateHash = async ({ plaintext, salt = 10 }) => {
    return await hash(plaintext, salt);
};
export const compareHash = async ({ plaintext, cypherText }) => {
    return await compare(plaintext, cypherText);
};
