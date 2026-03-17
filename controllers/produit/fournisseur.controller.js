const express = require("express")
const { Op } = require("sequelize")
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const Validation = require("../../class/Validation")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Fournisseur = require("../../models/Fournisseur")
const { v4: uuidv4 } = require("uuid");
const { required } = require("joi")

/**
 * Permet d'activer et desactivee'
 * @param {express.Request} req 
 * @param {express.Response} res 
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */

const change_status = async (req, res) => {
    try {
        const { ID_FOURNISSEUR } = req.params;
        const UtiObject = await Fournisseur.findByPk(ID_FOURNISSEUR, {
            attributes: ["ID_FOURNISSEUR", "ETAT"],
        });
        const temoige = UtiObject.toJSON();
        let ETAT = 1;
        if (temoige.ETAT) {
            ETAT = 0;
        } else {
            ETAT = 1;
        }

        await Fournisseur.update(
            { ETAT: ETAT },
            {
                where: { ID_FOURNISSEUR: ID_FOURNISSEUR },
            }
        );
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "succès",
        });
    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};
/**
 * fonction  Permet d'enregistrer les fournisseurs 
 * @param {express.Request} req 
 * @param {express.Response} res 
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */
const createFournisseur = async (req, res) => {
    try {
        const { ID_FOURNISSEUR, NIF, NOM_COMPLET, ADRESSE, TEL, EMAIL } = req.body
        const data = { ...req.body };
        const validation = new Validation(data, {
            NOM_COMPLET: {
                required: true,
                length: [1, 100],
                alpha: true
            },
            NIF: {
                required: false,
                length: [1, 50],
                unique: "fournisseur,NIF"
            },

            ADRESSE: {
                required: true,
                length: [1, 255],
                alpha: true
            },
            TEL: {
                // required: true,
                length: [1, 20],
                alpha: true,
                unique: "fournisseur,TEL"
            },
            EMAIL: {
                // required: true,
                length: [1, 100],
                alpha: true,
                email: true
            },


        },
            {
                NOM_COMPLET: {
                    required: "Ce champ est obligatoire",
                    length: "Le nom d'entite   ne doit pas depasser max(100 caracteres)",
                    alpha: "Le nom d'entite  est invalide"
                },
                ADRESSE: {
                    required: "Ce champ est obligatoire",
                    length: "L'adresse ne doit pas depasser max(255 caracteres)",
                    alpha: "Adresse est invalide"
                },
                TEL: {
                    //   required: "Ce champ est obligatoire",
                    length: "Le numéro du téléphone  ne doit pas depasser max(20 chiffres)",
                    alpha: "Adresse est invalide",
                    unique: "Le numéro de téléphone doit être unique",
                },
                NIF: {
                    //   required: "Ce champ est obligatoire",
                    length: "Le NIF  ne doit pas depasser max(50 caractere)",
                    unique: "Le NIF doit etre unique"
                },
                EMAIL: {
                    //   required: "Ce champ est obligatoire",
                    length: "L'e-mail  ne doit pas depasser max(200 caracteres)",
                    alpha: "Adresse est invalide",
                    email: "Email n'est pas valide"
                }
            })
        await validation.run()
        const isValid = await validation.isValidate()
        if (!isValid) {
            const errors = await validation.getErrors()
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }
        const idFournisseurFinal = ID_FOURNISSEUR && ID_FOURNISSEUR !== "" ? ID_FOURNISSEUR : uuidv4();
        const fournisseurExistant = await Fournisseur.findOne({
            where: { ID_FOURNISSEUR: idFournisseurFinal }
        });

        if (fournisseurExistant) {
            return res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Fournisseur déjà existant",
                result: fournisseurExistant
            });
        }

        const fourn = await Fournisseur.create({
            NOM_COMPLET, ADRESSE, TEL, EMAIL, NIF, ID_FOURNISSEUR: idFournisseurFinal
        })
        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le fournisseur  a bien ete cree avec succes",
            result: fourn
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
 * Permet pour la modification d'un fournisseur des produits
 * @param {express.Request} req 
 * @param {express.Response} res 
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */
const updatefournisseur = async (req, res) => {

    try {
        const { ID_FOURNISSEUR } = req.params;
        const { NOM_COMPLET, ADRESSE, NIF, TEL, EMAIL } = req.body

        const data = { ...req.body };
        const validation = new Validation(data, {
            NOM_COMPLET: {
                required: true,
                length: [1, 100],
                alpha: true
            },

            ADRESSE: {
                required: true,
                length: [1, 255],
                alpha: true
            },
            TEL: {
                // required: true,
                length: [1, 20],
                alpha: true
            },
            NIF: {
                // required: true,
                length: [1, 50],
                // unique: "fournisseur,NIF"
            },
            EMAIL: {
                // required: true,
                length: [1, 100],
                alpha: true,
                email: true
            },


        },
            {
                NOM_COMPLET: {
                    required: "Ce champ est obligatoire",
                    length: "Le nom d'entite   ne doit pas depasser max(100 caracteres)",
                    alpha: "Le nom d'entite  est invalide"
                },
                ADRESSE: {
                    required: "Ce champ est obligatoire",
                    length: "L'adresse ne doit pas depasser max(255 caracteres)",
                    alpha: "Adresse est invalide"
                },
                TEL: {
                    //   required: "Ce champ est obligatoire",
                    length: "Le numéro du téléphone  ne doit pas depasser max(20 chiffres)",
                    alpha: "Adresse est invalide"
                },
                NIF: {
                    //   required: "Ce champ est obligatoire",
                    length: "Le NIF ne doit pas depasser max(50 caractere)",
                    // unique: "Le NIF doit être unique",
                },
                EMAIL: {
                    //   required: "Ce champ est obligatoire",
                    length: "L'e-mail  ne doit pas depasser max(200 caracteres)",
                    alpha: "Adresse est invalide",
                    email: "Email n'est pas valide"
                }
            })
        await validation.run()
        const isValid = await validation.isValidate()
        if (!isValid) {
            const errors = await validation.getErrors()
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }


        const catl = await Fournisseur.update(
            {
                NOM_COMPLET, ADRESSE, TEL, EMAIL, NIF
            },
            {
                where: { ID_FOURNISSEUR: ID_FOURNISSEUR }
            })
        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Fournisseur  a modifie avec succes",
            result: catl
        });

    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }

};

/**
 * Permet d'afficher les fournisseurs
 * @param {express.Request} req 
 * @param {express.Response} res 
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */



const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search, fournisseurs } = req.query
        const defaultSortDirection = "DESC"
        const sortColumns = {
            fournisseur: {
                as: "fournisseur",
                fields: {
                    ID_FOURNISSEUR: 'ID_FOURNISSEUR',
                    NOM_COMPLET: 'NOM_COMPLET',
                    ADRESSE: 'ADRESSE',
                    TEL: 'TEL',
                    EMAIL: 'EMAIL',
                    ETAT: 'ETAT',
                    DATE_INSERTION: 'DATE_INSERTION',
                }
            }
        }
        var orderColumn, orderDirection

        // gestion du tri
        var sortModel
        if (sortField) {
            for (let key in sortColumns) {
                if (sortColumns[key].fields.hasOwnProperty(sortField)) {
                    sortModel = {
                        model: key,
                        as: sortColumns[key].as
                    }
                    orderColumn = sortColumns[key].fields[sortField]
                    break
                }
            }

        }
        if (!orderColumn || !sortModel) {
            orderColumn = sortColumns.fournisseur.fields.DATE_INSERTION;
            sortModel = {
                model: 'fournisseur',
                as: sortColumns.fournisseur.as
            }
        }
        //gestion de l'ordre de tri
        if (sortOrder == 1) {
            orderDirection = 'ASC';
        } else if (sortOrder == -1) {
            orderDirection = 'DESC';
        } else {
            orderDirection = defaultSortDirection;
        }
        // gestion de la recherche
        const globalSearchColumns = [
            "NOM_COMPLET", "ADRESSE", "TEL", "EMAIL"
        ];
        var globalSearchWhereLike = {};
        var fournisseursInfos = {}

        if (fournisseurs) {
            fournisseursInfos = { ID_FOURNISSEUR: fournisseurs }
        }
        if (search && search.trim() != "") {
            const searchWildCard = {};
            globalSearchColumns.forEach(colum => {
                searchWildCard[colum] = {
                    [Op.substring]: search
                };
            });
            globalSearchWhereLike = {
                [Op.or]: searchWildCard
            };
        }
        const result = await Fournisseur.findAndCountAll({
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [
                [sortModel, orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,
                ...fournisseursInfos
            },

        });
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des fournisseurs",
            result: {
                data: result.rows,
                totalRecords: result.count
            }
        });

    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Erreur interne du serveur, réessayer plus tard",
        });

    }
}

/**
 * Permet pour la suppression d'un fournisseur produits
 * @param {express.Request} req 
 * @param {express.Response} res 
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */
const deleteItems = async (req, res) => {
    try {
        const { ids } = req.body
        const itemsIds = JSON.parse(ids)
        await Fournisseur.destroy({
            where: {
                ID_FOURNISSEUR: {
                    [Op.in]: itemsIds
                }
            }
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Les elements ont ete supprimer avec success",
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
 * Permet pour recuperer un fournisseur selon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */
const findOnefournisseur = async (req, res) => {
    try {
        const { ID_FOURNISSEUR } = req.params
        const fourn = await Fournisseur.findOne({
            where: {
                ID_FOURNISSEUR
            },

        })
        if (fourn) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Fournisseur trouvee",
                result: fourn
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Fournisseur non trouve",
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
    createFournisseur,
    findAll,
    deleteItems,
    findOnefournisseur,
    updatefournisseur,
    change_status

}