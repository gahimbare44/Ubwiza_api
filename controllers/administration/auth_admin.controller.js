const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const md5 = require("md5")
const generateToken = require('../../utils/generateToken');
const TOKENS_CONFIG = require("../../constants/TOKENS_CONFIG")
const dotenv = require('dotenv');
const jwt = require("jsonwebtoken")
const { DEFAULT_JWT_REFRESH_PRIVATE_KEY } = require("../../config/app")
const Utilisateurs = require("../../models/Utilisateurs")
const Utilisateurs_tokens = require("../../models/Utilisateurs_tokens")
const Profil = require("../../models/Profil")
const Profil_roles = require("../../models/Profil_roles")
const generateCode = require("../../utils/generateCode")
const sendMail = require("../../utils/sendMail")
const Utilisateurs_otp_generates = require("../../models/Utilisateurs_otp_generates")
const ECONET_PHONE_NUMBER_STARTS = ["79", "71", "76", "72"];
const LUMITEL_PHONE_NUMBER_STARTS = ["69", "61", "68", "67", "62", "65", "66"];
const bcrypt = require("bcrypt")
const PROFILS = require("../../constants/PROFILS")
const Proprietaire = require("../../models/Proprietaire")

dotenv.config()


/**
 * Permet de vérifier la connexion d'un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */
const login = async (req, res) => {
    try {
        const { EMAIL, PASSWORD, deviceInfo: deviceInfoStr } = req.body;
        var deviceInfo
        if (deviceInfoStr) {
            deviceInfo = JSON.parse(deviceInfoStr)
        }
        const validation = new Validation(
            req.body,
            {
                EMAIL: {
                    required: true,
                    email: true
                },
                PASSWORD:
                {
                    required: true,
                },
            },
            {
                PASSWORD:
                {
                    required: "Le mot de passe est obligatoire",
                },
                EMAIL: {
                    required: "L'email est obligatoire",
                    email: "Email invalide"
                }
            }
        );
        await validation.run();
        const isValid = await validation.isValidate()
        const errors = await validation.getErrors()
        if (!isValid) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }
        const userObject = await Utilisateurs.findOne({
            where: { EMAIL: EMAIL, IS_ACTIF: 1 },
            attributes: ['ID_UTILISATEUR', 'PASSWORD', 'ID_PROFIL', 'USERNAME', 'TELEPHONE', 'EMAIL', 'NOM', 'PRENOM', 'IS_ACTIF', 'IMAGE'],
            include: [
                {
                    model: Profil,
                    as: "PROFIL",
                    attributes: ["ID_PROFIL", "DESCRIPTION"],
                    required: true,
                    include: [
                        {
                            model: Profil_roles,
                            attributes: ["ID_ROLE", "CAN_READ", "CAN_WRITE"],
                            as: "profil_roles",
                            required: false,
                        }
                    ]
                },
                {
                    model: Proprietaire,
                    as: 'proprietaire',
                    attributes: ['ID_PROPRIETAIRE', 'NOM_PRENOM_RESAUSOCIAUX',],
                    required: false,
                }
                // ,
                // {
                //     model:Utilisateur_roles,
                //     as: "utilisateur_roles",
                //     attributes: ["ID_ROLE","CAN_READ","CAN_WRITE"],
                //     separate: true, // Sépare les résultats des rôles de l'utilisateur
                //     order: [['ID_ROLE', 'ASC']] // Ordonne par l'ID_ROLE du modèle Utilisateur_roles
                // }
            ],
            order: [
                [{ model: Profil, as: "PROFIL" }, { model: Profil_roles, as: "profil_roles" }, "ID_ROLE", "ASC"]
            ]

        })


        if (userObject) {
            const user = userObject.toJSON()
            
            const validPassword = await bcrypt.compare(PASSWORD, user.PASSWORD)
            // const user = userObject.toJSON()
            // const pass = md5(PASSWORD)
            // if (user.PASSWORD == pass) {
            if (validPassword) {
                const tokenData = {
                    user: user.ID_UTILISATEUR,
                    proprietaire: user.proprietaire?.ID_PROPRIETAIRE,
                   
                }
                // const token = generateToken(tokenData, TOKENS_CONFIG.APP_ACCESS_TOKEN_MAX_AGE)
                // const token = generateToken({ user: user.ID_UTILISATEUR }, 3 * 12 * 30 * 24 * 3600)
                const token = generateToken(tokenData, 3 * 12 * 30 * 24 * 3600)
                const JWT_REFRESH_PRIVATE_KEY = process.env.JWT_REFRESH_PRIVATE_KEY || "\L/@B8?o4@vp-3MCt!,*\S@,e7+-TK]'a5M8o!t)!\cMqhw|aO4i8}Uq*L7,46)--}4c-]\[el/3D-G-F#pg4*FPP.xoYqa-W3,s|8.(tCa(s@uC;:L"
                const refreshToken = jwt.sign(tokenData, JWT_REFRESH_PRIVATE_KEY, {
                    expiresIn: TOKENS_CONFIG.REFRESH_TOKEN_MAX_AGE
                })
                // saving notification token and refresh token
                await Utilisateurs_tokens.create({
                    ID_UTILISATEUR: user.ID_UTILISATEUR,
                    REFRESH_TOKEN: refreshToken,
                    userAgent: deviceInfo?.userAgent,
                    vendor: deviceInfo?.vendor,
                    platform: deviceInfo?.platform,
                    appCodeName: deviceInfo?.appCodeName,
                    appName: deviceInfo?.appName,
                    appVersion: deviceInfo?.appVersion,
                    browserName: deviceInfo?.browserName,
                    browserVersion: deviceInfo?.browserVersion,
                    osName: deviceInfo?.osName,
                    osVersion: deviceInfo?.osVersion,
                    mobile: deviceInfo?.mobile
                })
                const { PASSWORD, ...other } = user
                res.status(RESPONSE_CODES.CREATED).json({
                    statusCode: RESPONSE_CODES.CREATED,
                    httpStatus: RESPONSE_STATUS.CREATED,
                    message: "Vous êtes connecté avec succès",
                    result: {
                        ...other,
                        token,
                        REFRESH_TOKEN: refreshToken
                    }
                })
            } else {
                validation.setError('main', 'Identifiants incorrects')
                const errors = await validation.getErrors()
                res.status(RESPONSE_CODES.NOT_FOUND).json({
                    statusCode: RESPONSE_CODES.NOT_FOUND,
                    httpStatus: RESPONSE_STATUS.NOT_FOUND,
                    message: "Utilisateur n'existe pas",
                    result: errors
                })
            }
        } else {
            validation.setError('main', 'Identifiants incorrects')
            const errors = await validation.getErrors()
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Utilisateur n'existe pas",
                result: errors
            })
        }
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
 * Marque l'utilisateur comme deconnecte
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */

const logout = async (req, res) => {
    try {
        const { PUSH_NOTIFICATION_TOKEN, REFRESH_TOKEN, user } = req.body;
        return console.log(req.body)
        const sessionObject = await Utilisateurs_tokens.findOne({
            where: {
                IS_ACTIVE: 1,
                REFRESH_TOKEN: REFRESH_TOKEN,
                ID_UTILISATEUR: user
            },
            attributes: ['ID_UTILISATEUR_TOKEN']
        })
        if (sessionObject) {
            const session = sessionObject.toJSON()
            await Utilisateurs_tokens.update({
                IS_ACTIVE: 0
            }, {
                where: {
                    ID_UTILISATEUR_TOKEN: session.ID_UTILISATEUR_TOKEN
                }
            })
        }
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Utilisateur deconnecte avec succes",
        })
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
 * Permet de retourner un nouveau access token
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */
const getNewAccessToken = async (req, res) => {
    try {
        const bearer = req.headers.authorization;
        const bearerToken = bearer && bearer.split(" ")[1];
        const accessToken = bearerToken;
        const refreshToken = req.headers['x-refresh-token']
        const validation = new Validation({ accessToken, refreshToken }, {
            accessToken: {
                required: true
            },
            refreshToken: {
                required: true
            }
        })
        const isValid = await validation.isValidate()
        if (!isValid) {
            const errors = await validation.getErrors()
            return res.status(422).json({ errors });
        }

        jwt.verify(refreshToken, process.env.JWT_REFRESH_PRIVATE_KEY || DEFAULT_JWT_REFRESH_PRIVATE_KEY, async (error, refreshPayload) => {
            try {
                if (error) {
                    return res.status(422).json({ message: "Invalid refresh token", authStatus: req.authStatus })
                }
                const userObject = await Utilisateurs_tokens.findOne({
                    attributes: ['ID_UTILISATEUR_TOKEN'],
                    where: {
                        REFRESH_TOKEN: refreshToken,
                        IS_ACTIVE: 1,
                    },
                    include: [{
                        model: Utilisateurs,
                        required: true,
                        as: 'utilisateur',
                        attributes: ['ID_UTILISATEUR']
                    }]
                })
                if (!userObject) {
                    return res.status(422).json({ message: "Invalid refresh token", authStatus: req.authStatus })
                }
                const user = await userObject.toJSON()
                var maxAge = TOKENS_CONFIG.APP_ACCESS_TOKEN_MAX_AGE
                const tokenData = {
                    user: user.utilisateur.ID_UTILISATEUR,
                    ID_PROFIL: PROFILS.admin
                }
                res.status(RESPONSE_CODES.OK).json({
                    statusCode: RESPONSE_CODES.OK,
                    httpStatus: RESPONSE_STATUS.OK,
                    message: "Nouveau access token",
                    result: generateToken(tokenData, maxAge)
                })
            } catch (error) {
                console.log(error)
                res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
                    statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
                    httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
                    message: "Erreur interne du serveur, réessayer plus tard",
                })
            }
        })
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
 * Permet de recuperer les info de l utilisateur lors de reinitialiser le mot de passe
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 18/10/2024
 */
const getInfoByEmail = async (req, res) => {
    try {

        const { email } = req.body;
        const validation = new Validation(
            req.body,
            {
                email:
                {
                    required: true,
                },
            },
            {
                email:
                {
                    required: "L'email est obligatoire",
                },
            }
        );
        await validation.run();
        const isValid = await validation.isValidate()
        const errors = await validation.getErrors()
        if (!isValid) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }
        const userObject = await Utilisateurs.findOne({
            where: { EMAIL: email },
            attributes: ['ID_UTILISATEUR', 'NOM', 'PRENOM', , 'USERNAME', 'TELEPHONE', 'EMAIL', 'IS_ACTIF'],
        })

        if (userObject) {
            const user = userObject.toJSON()

            const numero = user.TELEPHONE
            const phoneStart = numero.substring(0, 2)
            var code = generateCode(4)
            if ([...ECONET_PHONE_NUMBER_STARTS, ...LUMITEL_PHONE_NUMBER_STARTS].includes(phoneStart)) {
                //         code = generateCode(4)
                sendSMS(numero, `${code} est votre code de confirmation sur la plate forme`)
            }

            var subject = 'Réinitialisation du mot de passe'
            const mail = sendMail(
                {
                    to: user.EMAIL,
                    subject,
                },
                "email_reset",
                { code, __: req.__ }
            );
            const checkotp_exist = await Utilisateurs_otp_generates.findOne({
                where: { ID_UTILISATEUR: user.ID_UTILISATEUR },
                attributes: [
                    "ID_UTILISATEUR_OTP",
                    "ID_UTILISATEUR",
                    "OTP",
                    "IS_OTP_CONFIRMED",
                    "DATE_INSERTION",
                ],
            })
            if (checkotp_exist) {
                const userOtp = checkotp_exist.toJSON();
                await Utilisateurs_otp_generates.update(
                    {
                        OTP: code,
                        IS_OTP_CONFIRMED: 0,
                    },
                    {
                        where: {
                            ID_UTILISATEUR: userOtp.ID_UTILISATEUR,
                        },
                    }
                );
            } else {
                Utilisateurs_otp_generates.create({
                    ID_UTILISATEUR: user.ID_UTILISATEUR,
                    OTP: code,
                    IS_OTP_CONFIRMED: 0,
                });
            }
            // return console.log(user);
            res.status(RESPONSE_CODES.CREATED).json({
                statusCode: RESPONSE_CODES.CREATED,
                httpStatus: RESPONSE_STATUS.CREATED,
                message: "Votre OTP est cree avec succès",
                result: user
            })

        } else {
            validation.setError('main', 'Email incorrect')
            const errors = await validation.getErrors()
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Email incorrect",
                result: errors
            })
        }

    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
* Permet de recuperer les info de l utilisateur lors de la reinitialisation du  mot de passe
* @param {express.Request} req 
* @param {express.Response} res 
* @author leonard <habiyakareleonard2019@gmail.com>
* @date 18/10/2024
*/
const checkOTP = async (req, res) => {
    try {

        const { OTP, ID_UTILISATEUR } = req.body;
        // return console.log(OTP);
        const validation = new Validation(
            req.body,
            {
                OTP: {
                    required: "L'otp est obligatoire",
                },
            }
        );
        await validation.run();
        const isValid = await validation.isValidate();
        const errors = await validation.getErrors();
        if (!isValid) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors,
            });
        }
        const userObject = await Utilisateurs_otp_generates.findOne({
            where: { ID_UTILISATEUR: ID_UTILISATEUR },
            attributes: ["ID_UTILISATEUR_OTP", "ID_UTILISATEUR", "OTP", "IS_OTP_CONFIRMED"],
        });
        if (userObject) {
            const user = userObject.toJSON();
            if (user.OTP == OTP) {
                await Utilisateurs_otp_generates.update(
                    {
                        IS_OTP_CONFIRMED: 1,
                    },
                    {
                        where: {
                            ID_UTILISATEUR: user.ID_UTILISATEUR,
                        },
                    }
                );
                res.status(RESPONSE_CODES.CREATED).json({
                    statusCode: RESPONSE_CODES.CREATED,
                    httpStatus: RESPONSE_STATUS.CREATED,
                    message: "Votre OTP ",
                    result: user,
                });
            } else {
                validation.setError("main", "Code invalide");
                const errors = await validation.getErrors();
                res.status(RESPONSE_CODES.NOT_FOUND).json({
                    statusCode: RESPONSE_CODES.NOT_FOUND,
                    httpStatus: RESPONSE_STATUS.NOT_FOUND,
                    message: "Utilisateur n'existe pas",
                    result: errors,
                });
            }
        } else {
            validation.setError("main", "Votre compte n'existe pas");
            const errors = await validation.getErrors();
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Utilisateur n'existe pas",
                result: errors,
            });
        }
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
* Permet de modifier le mot de passe
* @param {express.Request} req 
* @param {express.Response} res 
* @author leonard <habiyakareleonard2019@gmail.com>
* @date 18/10/2024
*/
const changePWD = async (req, res) => {
    try {

        const { newPwd, confirmPwd, id } = req.body;
        const validation = new Validation(
            req.body,
            {
                newPwd:
                {
                    length: [4, 16],
                    required: true,
                },
                confirmPwd:
                {
                    length: [4, 16],
                    required: true,
                },
            },
            {
                newPwd:
                {
                    required: "Le mot de passe est obligatoire",
                },
                confirmPwd:
                {
                    required: "Le mot de passe est obligatoire",
                },

            }
        );
        await validation.run();
        const isValid = await validation.isValidate()
        const errors = await validation.getErrors()
        if (!isValid) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }

        if (newPwd == confirmPwd) {
            const salt = await bcrypt.genSalt()
            const PASSWORD = await bcrypt.hash(newPwd, salt)
            await Utilisateurs.update(
                {
                    PASSWORD
                },
                {
                    where: {
                        ID_UTILISATEUR: id
                    },
                }
            );
            res.status(RESPONSE_CODES.CREATED).json({
                statusCode: RESPONSE_CODES.CREATED,
                httpStatus: RESPONSE_STATUS.CREATED,
                message: "Vous êtes connecté avec succès",
                // result: {
                //   user
                // }
            })
        } else {
            validation.setError('main', 'Deux mot de passe ne sont pas identiques')
            const errors = await validation.getErrors()
            res.status(RESPONSE_CODES.BAD_REQUEST).json({
                statusCode: RESPONSE_CODES.BAD_REQUEST,
                httpStatus: RESPONSE_STATUS.BAD_REQUEST,
                message: "Deux mot de passe ne sont pas identiques",
                result: errors
            })
        }

    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


module.exports = {
    login,
    logout,
    getNewAccessToken,
    getInfoByEmail,
    checkOTP,
    changePWD
}