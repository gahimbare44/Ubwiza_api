const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const { Op } = require("sequelize");
const Motif_liberation = require("../../models/Motif_liberation");
//const Statut_inventaire = require("../../models/Statut_inventaire")


/**
* Modifier un motif liberation via son id
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 31/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updateMotif_liberation = async (req, res) => {

    try {
        const { ID_MOTIF_LIBERATION   } = req.params;
        const { MOTIF_DESCRIPTION } = req.body
        const data = { ...req.body };
        const validation = new Validation(data, {
            MOTIF_DESCRIPTION: {
                required: true,
                length: [1, 30],
                alpha: true
            }

        }, {
            MOTIF_DESCRIPTION: {
                required: "Ce champ est obligatoire",
                length: "Le motif  ne doit pas depasser max(30 caracteres)",
                alpha: "Le motif est invalide"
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

        const motif_liberation = await Motif_liberation.update({
            MOTIF_DESCRIPTION
        }, {
            where: { ID_MOTIF_LIBERATION : ID_MOTIF_LIBERATION  }
        })


        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le motif  liberation a modifie avec succes",
            result: motif_liberation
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
* Permet d'afficher les motifs liberation 
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 31/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

        const defaultSortField = "ID_MOTIF_LIBERATION"
        const defaultSortDirection = "ASC"
        const sortColumns = {
            motif_liberation: {
                as: "motif_liberation",
                fields: {
                    ID_MOTIF_LIBERATION : "ID_MOTIF_LIBERATION",
                    MOTIF_DESCRIPTION: 'MOTIF_DESCRIPTION',
                }
            },

        }

        var orderColumn, orderDirection

        // sorting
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
            orderColumn = sortColumns.motif_liberation.fields.ID_MOTIF_LIBERATION
            sortModel = {
                model: 'motif_liberation',
                as: sortColumns.motif_liberation.as
            }
        }

        // ordering
        if (sortOrder == 1) {
            orderDirection = 'ASC'
        } else if (sortOrder == -1) {
            orderDirection = 'DESC'
        } else {
            orderDirection = defaultSortDirection
        }

        // searching
        const globalSearchColumns = [
            "ID_MOTIF_LIBERATION",
            'MOTIF_DESCRIPTION',
        ]
        var globalSearchWhereLike = {}
        if (search && search.trim() != "") {
            const searchWildCard = {}
            globalSearchColumns.forEach(column => {
                searchWildCard[column] = {
                    [Op.substring]: search
                }
            })
            globalSearchWhereLike = {
                [Op.or]: searchWildCard
            }
        }
        const result = await Motif_liberation.findAndCountAll({
            offset: parseInt(first),
            order: [
                [sortModel, orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,
            },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des motifs  liberation",
            result: {
                data: result.rows,
                totalRecords: result.count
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
 * Permet pour recuperer  le motif liberation via son id
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 31/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findOneMotifliberation= async (req, res) => {
    try {
        const { ID_MOTIF_LIBERATION  } = req.params
        const motif_liberationdata = await Motif_liberation.findOne({
            where: {
                ID_MOTIF_LIBERATION
            },
        })
        if (motif_liberationdata) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "motif liberation trouve",
                result: motif_liberationdata
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "motif liberation non trouvé",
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
    findAll,
    findOneMotifliberation,
    updateMotif_liberation,

}