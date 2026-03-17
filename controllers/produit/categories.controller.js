const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const Categories= require("../../models/Categories")



/**
* Permet d'afficher la marque
* @param {express.Request} req 
* @param {express.Response} res 
* @author trenik <trenik@gmail.com>
 * @date 27/10/2025
*/

const findAllCategories = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

    const defaultSortField = "DATE_INSERTION";
    const defaultSortDirection = "DESC";
    
    const sortColumns = {
      marque: {
        as: "marques",
        fields: {
          ID_CATEGORIE: 'ID_CATEGORIE',
          LIBELLE: 'LIBELLE',
          DATE_INSERTION: 'DATE_INSERTION',
        }
      },
    };

    // Determine the sort model and column
    let orderColumn, sortModel;
    
    if (sortField in sortColumns.marque.fields) {
      orderColumn = sortColumns.marque.fields[sortField];
      sortModel = { model: 'marque', as: sortColumns.marque.as };
    } else {
      orderColumn = sortColumns.marque.fields[defaultSortField];
      sortModel = { model: 'marque', as: sortColumns.marque.as };
    }

    // Determine order direction
    const validSortOrders = {
      'ASC': 'ASC',
      'DESC': 'DESC'
    };

    const orderDirection = validSortOrders[sortOrder] || defaultSortDirection;

    // Searching
    const globalSearchColumns = ["ID_CATEGORIE", "LIBELLE", "DATE_INSERTION"];
    let globalSearchWhereLike = {};
    
    if (search && search.trim() !== "") {
      const searchWildCard = globalSearchColumns.map(column => ({
        [column]: { [Op.substring]: search }
      }));

      globalSearchWhereLike = {
        [Op.or]: searchWildCard
      };
    }

    const result = await Categories.findAndCountAll({
      offset: parseInt(first, 10),
      limit: parseInt(rows, 10), // Ensure to limit the number of records
      order: [[orderColumn, orderDirection]], // Fixed to use orderColumn directly
      where: {
        ...globalSearchWhereLike,
      },
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des marques",
      result: {
        data: result.rows,
        totalRecords: result.count,
      }
    });
    
  } catch (error) {
    console.error(error); // Use `console.error` for logging errors
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * Permet de creer une marque
 * @date  16/02/2024
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025>
 */

const createCategories = async (req, res) => {
  try {
    const { LIBELLE } = req.body
    const data = { ...req.body };
    const validation = new Validation(data, {
      LIBELLE: {
        required: true,
        length: [1, 20],
        alpha: true
      }

    }, {
      LIBELLE: {
        required: "Ce champ est obligatoire",
        length: "La marque ne doit pas depasser max(20 caracteres)",
        alpha: "La marque est invalide"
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
    const marque = await Categories.create({
      LIBELLE
    })

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "les marques",
      result: marque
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
* Modifier la marque  via son id
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 22/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updateAtegorie = async (req, res) => {

  try {
    const {  ID_CATEGORIE } = req.params;
    const { LIBELLE, } = req.body
    const data = { ...req.body };
    const validation = new Validation(data, {
      LIBELLE: {
        required: true,
        length: [1, 20],
        alpha: true
      }

    }, {
      LIBELLE: {
        required: "Ce champ est obligatoire",
        length: "La marque doit pas depasser max(20 caracteres)",
        alpha: "La marque    est invalide"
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

    const marque = await Categories.update({
      LIBELLE
    }, {
      where: {ID_CATEGORIE : ID_CATEGORIE  }
    })
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les elements ont ete modifier avec success",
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
 * Permet de supprimer la marque selon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */

const deleteItems = async (req, res) => {
  try {
    const { ids } = req.body
    
    const itemsIds = JSON.parse(ids)
    await Categories.destroy({
      where: {
        ID_CATEGORIE : {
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
 * Permet pour recuperer une marqueselon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @@author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */

//
/**
 * Permet de recuperer les droits de la marque
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
 */
const findOneCategories = async (req, res) => {
  try {
    const { ID_CATEGORIE  } = req.params
    const marque = await Categories.findOne({
      where: {
        ID_CATEGORIE 
      },
    
    })
    if (marque) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Le marque",
        result: marque
      })
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Le marque non trouve",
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
  createCategories,
  findAllCategories,
  findOneCategories,
  updateAtegorie,
  deleteItems
}