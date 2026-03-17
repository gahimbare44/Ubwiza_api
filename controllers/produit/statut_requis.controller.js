const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const Statut_requis= require("../../models/Statut_requis")



/**
* Permet d'afficher le statut requis
* @param {express.Request} req 
* @param {express.Response} res 
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
*/
const findAllStatutre = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

    const defaultSortField = "IDSTATUT_REQUIS"
    const defaultSortDirection = "DESC"
    const sortColumns = {
      statut_requis: {
        as: "statut_requis",
        fields: {
          IDSTATUT_REQUIS : 'IDSTATUT_REQUIS',
          DESCRIPTION: 'DESCRIPTION',
         
         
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
      orderColumn = sortColumns.statut_requis.fields.IDSTATUT_REQUIS
      sortModel = {
        model: 'statut_requis',
        as: sortColumns.statut_requis.as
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
      "IDSTATUT_REQUIS",
      'DESCRIPTION',
     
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
    const result = await Statut_requis.findAndCountAll({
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
      message: "Liste des statut requis",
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
* Modifier le statut requis  via son id
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 22/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updateStatutre = async (req, res) => {

  try {
    const {  IDSTATUT_REQUIS } = req.params;
    const { DESCRIPTION } = req.body
    const data = { ...req.body };
    const validation = new Validation(data, {
      DESCRIPTION: {
                required: true,
                length: [1, 30],
                alpha: true
            }

        }, {
            DESCRIPTION: {
                required: "Ce champ est obligatoire",
                length: "La description ne doit pas depasser max(30 caracteres)",
                alpha: "La description est invalide"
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

    const statutrequis = await Statut_requis.update({
      DESCRIPTION
    }, {
      where: {IDSTATUT_REQUIS : IDSTATUT_REQUIS }
    })
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les elements ont ete modifier avec success",
      result: statutrequis
    })
    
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
 * Permet pour recuperer un model selon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @@author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */
const findOneStatutre = async (req, res) => {
  try {
    const { IDSTATUT_REQUIS  } = req.params
    const statut_requis = await Statut_requis.findOne({
      where: {
        IDSTATUT_REQUIS
      },
      
    })
    if (statut_requis) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Statut_requis",
        result: statut_requis
      })
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: " Le statut non trouvé",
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
  
  findAllStatutre,
  findOneStatutre,

  updateStatutre
}